package com.javy.backend.order_service.service;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.cart_service.repository.CartRepository;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.model.Order;
import com.javy.backend.order_service.model.OrderItem;
import com.javy.backend.order_service.model.OrderItemId;
import com.javy.backend.order_service.repository.OrderItemRepository;
import com.javy.backend.order_service.repository.OrderRepository;
import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.ShippingAddress;
import com.javy.backend.user_service.model.User;
import com.javy.backend.user_service.repository.BillingAddressRepository;
import com.javy.backend.user_service.repository.CardRepository;
import com.javy.backend.user_service.repository.ShippingAddressRepository;
import com.javy.backend.user_service.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import static com.javy.backend.order_service.model.ShippingStatus.*;

@Service
public class OrderService {

    private final OrderRepository orderRepo;
    private final OrderItemRepository orderItemRepo;
    private final UserRepository userRepo;
    private final CartRepository cartRepo;
    private final ShippingAddressRepository shippingRepo;
    private final BillingAddressRepository billingRepo;
    private final CardRepository cardRepo;

    public OrderService(OrderRepository orderRepo,
                        OrderItemRepository orderItemRepo,
                        UserRepository userRepo,
                        CartRepository cartRepo,
                        ShippingAddressRepository shippingRepo,
                        BillingAddressRepository billingRepo,
                        CardRepository cardRepo
    ) {
        this.orderRepo = orderRepo;
        this.orderItemRepo = orderItemRepo;
        this.userRepo = userRepo;
        this.cartRepo = cartRepo;
        this.shippingRepo = shippingRepo;
        this.billingRepo = billingRepo;
        this.cardRepo = cardRepo;
    }

    /**
     *
     * @param userId
     * @param cartId
     * @param request
     * @return
     */

    @Transactional
    public CheckoutResponse getCheckout(UUID userId, UUID cartId, CheckoutRequest request) {
        //create an new order object
        //create each order item with each catalog id
        //subtract the catalog qty
        //clear the cart and delete, then return checkout response

        //check if userId and cartId is valid
        if (userId == null) { throw new IllegalArgumentException("User is null");}
        if (cartId == null) { throw new IllegalArgumentException("Cart is null");}

        User user = userRepo.findById(userId).orElseThrow(() -> new NotFoundException("User cannot be found"));
        Cart cart = cartRepo.findByCartIdAndUserId(cartId, userId).orElseThrow(() -> new NotFoundException("Cart cannot be found"));
        ShippingAddress shippingAddress;
        BillingAddress billingAddress;
        Card card;
        Set<CartItem> items = cart.getCartItems();
        Order newOrder = new Order();

        //check catalog is active and there is enough stock. If there is, place into OrderItems
        if (items.isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        for (CartItem item : items) {
            Catalog catalog = item.getCatalog();
            if (!catalog.isActive()) {
                throw new BadRequestException("Catalog item is currently not an active listing");
            }

            if (catalog.getQuantity() < item.getQuantity()) {
                throw new BadRequestException("There is not enough inventory stock for this item");
            }

            //create new order item
            UUID catalogId = item.getCatalog().getCatalogId();
            OrderItemId orderItemId = new OrderItemId(newOrder.getOrderId(), catalog.getCatalogId());
            OrderItem newItem = new OrderItem();
            newItem.setId(orderItemId);
            newItem.setOrder(newOrder);
            newItem.setCatalog(catalog);
            newItem.setQuantity(item.getQuantity());
            newOrder.getOrderItems().add(newItem);
            orderItemRepo.save(newItem);

            //subtract catalog inventory
            catalog.setQuantity(catalog.getQuantity() - item.getQuantity());
        }

        //Get the shipping address. If request does not have shipping address, get from user saved address, else throw exception
        if (request.shippingId() == null) {
            List<ShippingAddress> addressList = shippingRepo.findAllByUserIdAndIsDefaultTrue(userId);
            //check there is only one default address
            if (addressList.size() != 1) {
                throw new BadRequestException("Invalid default shipping address");
            }
            shippingAddress = addressList.getFirst();

        } else {
            shippingAddress = shippingRepo.findById(request.shippingId()).orElseThrow(
                    () -> new NotFoundException("Shipping address not found"));
        }

        //Get the billing address. If request does not have billing address, get from user saved address, else throw exception
        if (request.billingId() == null) {
            List<BillingAddress> addressList = billingRepo.findAllByUserIdAndIsDefaultTrue(userId);
            //check there is only one default address
            if (addressList.size() != 1) {
                throw new BadRequestException("Invalid default billing address");
            }
            billingAddress = addressList.getFirst();

        } else {
            billingAddress = billingRepo.findById(request.billingId()).orElseThrow(
                    () -> new NotFoundException("Billing address not found"));
        }

        //get the card id information and check if it's a valid payment the user has
        if (request.cardId() == null) {
            throw new IllegalArgumentException("Card Id is null");
        }
        card = cardRepo.findByCardIdAndUserId(request.cardId(), user.getId()).orElseThrow(
                () -> new NotFoundException("Card information not found for this user"));

        //set the new order
        newOrder.setTotal(cart.getTotal());
        newOrder.setSubtotal(cart.getSubtotal());
        newOrder.setTax(cart.getTax());
        newOrder.setShippingStatus(ORDER_PLACED);
        newOrder.setUser(user);
        newOrder.setCard(card);
        newOrder.setShippingAddress(shippingAddress);
        newOrder.setBillingAddress(billingAddress);

        Order saved = orderRepo.save(newOrder);
        cart.getCartItems().clear();
        cartRepo.delete(cart);

        return CheckoutResponse.from(saved);
    }


    /**
     * Retrieves a list of orders from a user
     *
     * @param userId the user we are trying to get order history from
     * @return A list of ordered responses that represent all of the users orders
     */
    public List<OrderResponse> getOrderHistory(UUID userId) {
        if (userId == null) {
            throw new IllegalArgumentException("UserId is null");
        }
        List<Order> orderList = orderRepo.findByUserIdOrderByDateDesc(userId);
        return orderList.stream().map(OrderResponse::from).toList();
    }



    /**
     * Retrieve an order by its identifier and the user it belongs to
     *
     * @param userId the user id the order belongs to
     * @param orderId the order identifier
     * @return an order response dto with information about the order
     */
    public OrderResponse getOrderById(UUID userId, UUID orderId) {
        if (userId == null) {
            throw new IllegalArgumentException("User cannot be null");
        }

        if (orderId == null) {
            throw new IllegalArgumentException("Order cannot be null");
        }

        Order order = orderRepo.findByUserIdAndOrderId(userId, orderId).orElseThrow(() -> new NotFoundException("Order cannot be found"));
        return OrderResponse.from(order);
    }


}

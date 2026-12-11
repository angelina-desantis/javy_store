package com.javy.backend.order_service.service;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.cart_service.repository.CartRepository;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderDetailedResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.model.Order;
import com.javy.backend.order_service.model.OrderItem;
import com.javy.backend.order_service.model.OrderItemId;
import com.javy.backend.order_service.repository.OrderItemRepository;
import com.javy.backend.order_service.repository.OrderRepository;
import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import com.javy.backend.user_service.dto.response.BillingAddressResponse;
import com.javy.backend.user_service.dto.response.CardResponse;
import com.javy.backend.user_service.dto.response.ShippingAddressResponse;
import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.ShippingAddress;
import com.javy.backend.user_service.model.User;
import com.javy.backend.user_service.repository.BillingAddressRepository;
import com.javy.backend.user_service.repository.CardRepository;
import com.javy.backend.user_service.repository.ShippingAddressRepository;
import com.javy.backend.user_service.repository.UserRepository;
import com.javy.backend.user_service.service.BillingAddressService;
import com.javy.backend.user_service.service.CardService;
import com.javy.backend.user_service.service.ShippingAddressService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.transaction.Transactional;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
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
    private final ShippingAddressService shippingService;
    private final BillingAddressService billingService;
    private final CardService cardService;

    public OrderService(OrderRepository orderRepo,
                        OrderItemRepository orderItemRepo,
                        UserRepository userRepo,
                        CartRepository cartRepo,
                        ShippingAddressRepository shippingRepo,
                        BillingAddressRepository billingRepo,
                        CardRepository cardRepo,
                        ShippingAddressService shippingService,
                        BillingAddressService billingService,
                        CardService cardService
    ) {
        this.orderRepo = orderRepo;
        this.orderItemRepo = orderItemRepo;
        this.userRepo = userRepo;
        this.cartRepo = cartRepo;
        this.shippingRepo = shippingRepo;
        this.billingRepo = billingRepo;
        this.cardRepo = cardRepo;
        this.shippingService = shippingService;
        this.billingService = billingService;
        this.cardService = cardService;
    }


    public ShippingAddress useDefaultShipAddress(UUID userId) {
        List<ShippingAddress> shippingAddressList = shippingRepo.findAllByUserIdAndIsDefaultTrue(userId);

        if (shippingAddressList.isEmpty()) {
            throw new IllegalArgumentException("User does not have a default shipping address saved");
        }
        if (shippingAddressList.size() != 1) {
            throw new IllegalArgumentException("User has multiple default shipping addresses");
        }

        return shippingAddressList.getFirst();
    }

    public BillingAddress useDefaultBillAddress(UUID userId) {
        List<BillingAddress> billingAddressList = billingRepo.findAllByUserIdAndIsDefaultTrue(userId);

        if (billingAddressList.isEmpty()) {
            throw new IllegalArgumentException("User does not have a default billing address saved");
        }
        if (billingAddressList.size() != 1) {
            throw new IllegalArgumentException("User has multiple default billing addresses");
        }

        return billingAddressList.getFirst();
    }

    public Card useDefaultCard(UUID userId) {
        List<Card> cardList = cardRepo.findAllByUserIdAndIsDefaultTrue(userId);

            if (cardList.isEmpty()) {
                throw new IllegalArgumentException("User does not have any default payment methods");
            }
            if (cardList.size() != 1) {
                throw new IllegalArgumentException("User has multiple default payment methods");
            }

        return cardList.getFirst();
    }




    /**
     * Checks if the user is using a new shipping address. If not, then use default saved address
     *
     * @param userId
     * @param request
     * @return
     */
    public ShippingAddress isDefaultShippingAddress(UUID userId, ShippingAddressRequest shippingAddressRequest) {
        // User did not provide a new shipping address, thus use their default address saved in their profile
        if (shippingAddressRequest == null) {
           return useDefaultShipAddress(userId);
        } else {
            //Add new shipping address
            ShippingAddressResponse response = shippingService.addAddress(userId, shippingAddressRequest);
            return shippingRepo.findByIdAndUserId(response.id(), userId).orElseThrow(() -> new NotFoundException("Shipping address was not saved"));
        }
    }

    /**
     * Check if user entered a new billing address.
     *
     * @param userId
     * @param billingAddressRequest
     */
    public BillingAddress isDefaultBillingAddress(UUID userId, BillingAddressRequest billingAddressRequest) {
        // user did not enter a new billing address, use default saved on their profile
        if (billingAddressRequest == null) {
            return useDefaultBillAddress(userId);

        } else {
            //Get all billing addresses this user saved
            BillingAddressResponse response = billingService.addAddress(userId, billingAddressRequest);
            return billingRepo.findByIdAndUserId(response.id(), userId).orElseThrow(() -> new NotFoundException("Billing address was not saved"));
        }
    }

    /**
     * Check if user entered a new payment information. If not, then use default payment
     *
     * @param userId
     * @param cardRequest
     * @return
     */
    public Card isDefaultCard(UUID userId, CardRequest cardRequest) {
        // user did not enter a new billing address, use default saved on their profile
        if (cardRequest == null) {
            return useDefaultCard(userId);
        } else {
            //check to see if cart is already saved
            CardResponse response = cardService.addCard(userId, cardRequest);
            return cardRepo.findByCardIdAndUserId(response.id(), userId).orElseThrow(() -> new NotFoundException("Card payment was not saved"));
        }

    }


    /**
     * Convert a cart into an order
     *
     * @param userId
     * @param cartId
     * @param checkoutRequest
     * @return
     */

    @Transactional
    public CheckoutResponse getCheckout(UUID userId, UUID cartId, CheckoutRequest checkoutRequest) {
        ShippingAddress shippingAddress;
        BillingAddress billingAddress;
        Card card;

        if (checkoutRequest == null) {
            //Get default payment, shipping, and billing information
            shippingAddress = useDefaultShipAddress(userId);
            billingAddress = useDefaultBillAddress(userId);
            card = useDefaultCard(userId);
        } else {
            //Get users new payment, shipping, and billing information
            shippingAddress = isDefaultShippingAddress(userId, checkoutRequest.shippingAddressRequest());
            billingAddress = isDefaultBillingAddress(userId, checkoutRequest.billingAddressRequest());
            card = isDefaultCard(userId, checkoutRequest.cardRequest());
        }

        //Get our variables
        User user = userRepo.findById(userId).orElseThrow(() -> new NotFoundException("User cannot be found"));
        Cart cart = cartRepo.findByCartIdAndUserId(cartId, userId).orElseThrow(() -> new NotFoundException("Cart cannot be found"));

        //Get all the items saved in users cart
        Set<CartItem> items = cart.getCartItems();
        if (items.isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        //Create a new order
        Order newOrder = new Order();
        //set the new order
        newOrder.setTotal(cart.getTotal());
        newOrder.setSubtotal(cart.getSubtotal());
        newOrder.setTax(cart.getTax());
        newOrder.setShippingStatus(ORDER_PLACED);
        newOrder.setUser(user);
        newOrder.setCard(card);
        newOrder.setShippingAddress(shippingAddress);
        newOrder.setBillingAddress(billingAddress);
        newOrder.setOrderItems(new HashSet<>());
        Order saved = orderRepo.save(newOrder);

        //For each item in the cart, check if there's enough inventory and is an active listing.
        for (CartItem item : items) {
            Catalog catalog = item.getCatalog();

            //Validate catalog listing
            OrderItem newItem = getOrderItem(item, catalog, newOrder);
            newOrder.getOrderItems().add(newItem);
            orderItemRepo.save(newItem);

            //update the item's inventory
            catalog.setQuantity(catalog.getQuantity() - item.getQuantity());
        }

        //clear and set values to 0
        cart.getCartItems().clear();
        cart.setSubtotal(BigDecimal.ZERO);
        cart.setTotal(BigDecimal.ZERO);

        return CheckoutResponse.from(saved);
    }

    private @NonNull OrderItem getOrderItem(CartItem item, Catalog catalog, Order newOrder) {
        if (!catalog.isActive()) {
            throw new BadRequestException("Item listing is not active");
        }
        if (catalog.getQuantity() < item.getQuantity()) {
            throw new BadRequestException("Insufficient stock");
        }

        //create new order item
        UUID catalogId = item.getCatalog().getCatalogId();
        OrderItemId orderItemId = new OrderItemId(newOrder.getOrderId(), catalog.getCatalogId());
        OrderItem newItem = new OrderItem();
        newItem.setId(orderItemId);
        newItem.setOrder(newOrder);
        newItem.setCatalog(catalog);
        newItem.setQuantity(item.getQuantity());
        return newItem;
    }


    /**
     * Retrieves a list of orders from a user
     *
     * @param userId the user we are trying to get order history from
     * @return A list of ordered responses that represent all of the users orders
     */
    @Transactional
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
    @Transactional
    public OrderDetailedResponse getOrderById(UUID userId, UUID orderId) {
        if (userId == null) {
            throw new IllegalArgumentException("User cannot be null");
        }

        if (orderId == null) {
            throw new IllegalArgumentException("Order cannot be null");
        }

        Order order = orderRepo.findByUserIdAndOrderId(userId, orderId).orElseThrow(() -> new NotFoundException("Order cannot be found"));
        return OrderDetailedResponse.from(order);
    }


}

package com.javy.backend.order_service.service;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.cart_service.repository.CartRepository;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderDetailedResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.model.Order;
import com.javy.backend.order_service.model.OrderAddress;
import com.javy.backend.order_service.model.OrderItem;
import com.javy.backend.order_service.model.OrderItemId;
import com.javy.backend.order_service.model.ShippingStatus;
import com.javy.backend.order_service.repository.OrderItemRepository;
import com.javy.backend.order_service.repository.OrderRepository;
import com.javy.backend.shared.config.StoreTimeZone;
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
import jakarta.transaction.Transactional;
import org.jspecify.annotations.NonNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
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
    private final CatalogRepository catalogRepo;
    private final StoreTimeZone storeTimeZone;
    private final PaymentService paymentService;

    public OrderService(OrderRepository orderRepo,
                        OrderItemRepository orderItemRepo,
                        UserRepository userRepo,
                        CartRepository cartRepo,
                        ShippingAddressRepository shippingRepo,
                        BillingAddressRepository billingRepo,
                        CardRepository cardRepo,
                        ShippingAddressService shippingService,
                        BillingAddressService billingService,
                        CardService cardService,
                        CatalogRepository catalogRepo,
                        StoreTimeZone storeTimeZone,
                        PaymentService paymentService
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
        this.catalogRepo = catalogRepo;
        this.storeTimeZone = storeTimeZone;
        this.paymentService = paymentService;
    }


    public ShippingAddress useDefaultShipAddress(UUID userId) {
        List<ShippingAddress> shippingAddressList = shippingRepo.findAllByUserIdAndIsDefaultTrue(userId);

        if (shippingAddressList.isEmpty()) {
            throw new BadRequestException("User does not have a default shipping address saved");
        }
        if (shippingAddressList.size() != 1) {
            throw new BadRequestException("User has multiple default shipping addresses");
        }

        return shippingAddressList.getFirst();
    }

    public BillingAddress useDefaultBillAddress(UUID userId) {
        List<BillingAddress> billingAddressList = billingRepo.findAllByUserIdAndIsDefaultTrue(userId);

        if (billingAddressList.isEmpty()) {
            throw new BadRequestException("User does not have a default billing address saved");
        }
        if (billingAddressList.size() != 1) {
            throw new BadRequestException("User has multiple default billing addresses");
        }

        return billingAddressList.getFirst();
    }

    public Card useDefaultCard(UUID userId) {
        List<Card> cardList = cardRepo.findAllByUserIdAndIsDefaultTrue(userId);

            if (cardList.isEmpty()) {
                throw new BadRequestException("User does not have any default payment methods");
            }
            if (cardList.size() != 1) {
                throw new BadRequestException("User has multiple default payment methods");
            }

        return cardList.getFirst();
    }




    /**
     * Decides which shipping address to use for this order.
     * <p>
     * 1. The user selected one of their saved addresses: use it.
     * 2. The user entered an address they already saved: use the saved one.
     * 3. The user entered a new address: save it if they have room, otherwise use it for this order only.
     * 4. The user entered nothing: use their default address.
     * <p>
     * An address used for this order only is returned unsaved (it has no id), so the order
     * keeps just its own copy of it.
     *
     * @param userId the user placing the order
     * @param shippingAddressId the id of a saved address the user selected, or null
     * @param shippingAddressRequest a new address the user entered, or null
     * @return the shipping address to use
     */
    public ShippingAddress isDefaultShippingAddress(UUID userId, UUID shippingAddressId, ShippingAddressRequest shippingAddressRequest) {
        // User selected one of their saved addresses
        if (shippingAddressId != null) {
            return shippingRepo.findByIdAndUserId(shippingAddressId, userId).orElseThrow(() -> new NotFoundException("Shipping address cannot be found"));
        }

        // User did not provide a new shipping address, thus use their default address saved in their profile
        if (shippingAddressRequest == null) {
           return useDefaultShipAddress(userId);
        }

        // User re-entered an address they already saved
        Optional<ShippingAddress> saved = shippingRepo.findByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCode(
                userId,
                shippingAddressRequest.street().trim(),
                shippingAddressRequest.city().trim(),
                shippingAddressRequest.province().trim(),
                shippingAddressRequest.country().trim(),
                shippingAddressRequest.postalCode().trim());
        if (saved.isPresent()) {
            return saved.get();
        }

        // Add new shipping address if the user has room for it
        if (shippingService.canSaveAddress(userId)) {
            ShippingAddressResponse response = shippingService.addAddress(userId, shippingAddressRequest);
            return shippingRepo.findByIdAndUserId(response.id(), userId).orElseThrow(() -> new NotFoundException("Shipping address was not saved"));
        }

        // Address book is full: use the address for this order only
        ShippingAddress unsaved = new ShippingAddress();
        unsaved.setStreet(shippingAddressRequest.street().trim());
        unsaved.setCity(shippingAddressRequest.city().trim());
        unsaved.setProvince(shippingAddressRequest.province().trim());
        unsaved.setCountry(shippingAddressRequest.country().trim());
        unsaved.setPostalCode(shippingAddressRequest.postalCode().trim());
        return unsaved;
    }

    /**
     * Decides which billing address to use for this order.
     * Follows the same rules as {@link #isDefaultShippingAddress}.
     *
     * @param userId the user placing the order
     * @param billingAddressId the id of a saved address the user selected, or null
     * @param billingAddressRequest a new address the user entered, or null
     * @return the billing address to use
     */
    public BillingAddress isDefaultBillingAddress(UUID userId, UUID billingAddressId, BillingAddressRequest billingAddressRequest) {
        // User selected one of their saved addresses
        if (billingAddressId != null) {
            return billingRepo.findByIdAndUserId(billingAddressId, userId).orElseThrow(() -> new NotFoundException("Billing address cannot be found"));
        }

        // user did not enter a new billing address, use default saved on their profile
        if (billingAddressRequest == null) {
            return useDefaultBillAddress(userId);
        }

        // User re-entered an address they already saved
        Optional<BillingAddress> saved = billingRepo.findByUserIdAndStreetAndCityAndProvinceAndCountryAndPostalCode(
                userId,
                billingAddressRequest.street().trim(),
                billingAddressRequest.city().trim(),
                billingAddressRequest.province().trim(),
                billingAddressRequest.country().trim(),
                billingAddressRequest.postalCode().trim());
        if (saved.isPresent()) {
            return saved.get();
        }

        // Add new billing address if the user has room for it
        if (billingService.canSaveAddress(userId)) {
            BillingAddressResponse response = billingService.addAddress(userId, billingAddressRequest);
            return billingRepo.findByIdAndUserId(response.id(), userId).orElseThrow(() -> new NotFoundException("Billing address was not saved"));
        }

        // Address book is full: use the address for this order only
        BillingAddress unsaved = new BillingAddress();
        unsaved.setStreet(billingAddressRequest.street().trim());
        unsaved.setCity(billingAddressRequest.city().trim());
        unsaved.setProvince(billingAddressRequest.province().trim());
        unsaved.setCountry(billingAddressRequest.country().trim());
        unsaved.setPostalCode(billingAddressRequest.postalCode().trim());
        return unsaved;
    }

    /**
     * Decides which card to pay with for this order.
     * Follows the same rules as {@link #isDefaultShippingAddress}. A card used for this order only
     * is still fully validated, but is never stored.
     *
     * @param userId the user placing the order
     * @param cardId the id of a saved card the user selected, or null
     * @param cardRequest a new card the user entered, or null
     * @return the card to pay with
     */
    public Card isDefaultCard(UUID userId, UUID cardId, CardRequest cardRequest) {
        // User selected one of their saved cards
        if (cardId != null) {
            return cardRepo.findByCardIdAndUserId(cardId, userId).orElseThrow(() -> new NotFoundException("Card cannot be found"));
        }

        // user did not enter a new card, use default saved on their profile
        if (cardRequest == null) {
            return useDefaultCard(userId);
        }

        //check to see if card is already saved
        Optional<Card> saved = cardRepo.findByUserIdAndCardNo(userId, cardRequest.cardNo());
        if (saved.isPresent()) {
            return saved.get();
        }

        // Add new card if the user has room for it
        if (cardService.canSaveCard(userId)) {
            CardResponse response = cardService.addCard(userId, cardRequest);
            return cardRepo.findByCardIdAndUserId(response.id(), userId).orElseThrow(() -> new NotFoundException("Card payment was not saved"));
        }

        // Wallet is full: validate the card and use it for this order only
        cardService.validateCard(cardRequest);
        Card unsaved = new Card();
        unsaved.setCardNo(cardRequest.cardNo());
        unsaved.setNameOnCard(cardRequest.nameOnCard());
        unsaved.setCardType(cardRequest.cardType());
        unsaved.setExpiryDate(cardRequest.expiryDate());
        return unsaved;
    }


    /**
     * Convert the user's cart into an order
     * <p>
     * The order keeps its own copy of the prices, game names, card, and addresses used,
     * so purchase history never changes when the catalog or the user's saved details change.
     *
     * @param userId the user placing the order
     * @param checkoutRequest the card and addresses to use, or null to use the user's defaults
     * @return the placed order
     */

    @Transactional
    public CheckoutResponse getCheckout(UUID userId, CheckoutRequest checkoutRequest) {
        //Get our variables
        User user = userRepo.findById(userId).orElseThrow(() -> new NotFoundException("User cannot be found"));
        Cart cart = cartRepo.findByUserId(userId).orElseThrow(() -> new BadRequestException("Cart is empty"));

        //Get all the items saved in users cart
        Set<CartItem> items = cart.getCartItems();
        if (items.isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        ShippingAddress shippingAddress;
        BillingAddress billingAddress;
        Card card;

        if (checkoutRequest == null) {
            //Get default payment, shipping, and billing information
            shippingAddress = useDefaultShipAddress(userId);
            billingAddress = useDefaultBillAddress(userId);
            card = useDefaultCard(userId);
        } else {
            //Get users selected or new payment, shipping, and billing information
            shippingAddress = isDefaultShippingAddress(userId, checkoutRequest.shippingAddressId(), checkoutRequest.shippingAddressRequest());
            billingAddress = isDefaultBillingAddress(userId, checkoutRequest.billingAddressId(), checkoutRequest.billingAddressRequest());
            card = isDefaultCard(userId, checkoutRequest.cardId(), checkoutRequest.cardRequest());
        }

        //Charge the card. If it is declined, the whole checkout is rolled back:
        //no order is made, stock and the cart stay the same, and a new card is not saved
        paymentService.authorize(card);

        //Create a new order
        Order newOrder = new Order();
        //set the new order
        newOrder.setTax(cart.getTax());
        newOrder.setShippingStatus(ORDER_PLACED);
        newOrder.setUser(user);
        newOrder.setOrderItems(new HashSet<>());

        //Only link records that are actually saved; unsaved ones were used for this order only
        newOrder.setCard(card.getCardId() != null ? card : null);
        newOrder.setShippingAddress(shippingAddress.getId() != null ? shippingAddress : null);
        newOrder.setBillingAddress(billingAddress.getId() != null ? billingAddress : null);

        //Snapshot of the card and addresses at the time of purchase
        newOrder.setCardType(card.getCardType());
        newOrder.setCardLastFour(card.getCardNo().substring(card.getCardNo().length() - 4));
        newOrder.setNameOnCard(card.getNameOnCard());
        newOrder.setCardExpiryDate(card.getExpiryDate());
        newOrder.setShippingDetails(OrderAddress.from(shippingAddress));
        newOrder.setBillingDetails(OrderAddress.from(billingAddress));

        //Totals are filled in below once every item's price is known
        newOrder.setSubtotal(BigDecimal.ZERO);
        newOrder.setTotal(BigDecimal.ZERO);
        Order saved = orderRepo.save(newOrder);

        //For each item in the cart, check if there's enough inventory and is an active listing.
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem item : items) {
            Catalog catalog = item.getCatalog();

            //Validate catalog listing
            OrderItem newItem = getOrderItem(item, catalog, newOrder);
            newOrder.getOrderItems().add(newItem);
            orderItemRepo.save(newItem);

            subtotal = subtotal.add(newItem.getUnitPrice().multiply(BigDecimal.valueOf(newItem.getQuantity())));

            //update the item's inventory
            catalog.setQuantity(catalog.getQuantity() - item.getQuantity());
        }

        //Charge the current catalog prices, not the cart's running totals (which can be out of date)
        newOrder.setSubtotal(subtotal);
        newOrder.setTotal(subtotal
                .multiply(newOrder.getTax().add(BigDecimal.ONE))
                .setScale(2, RoundingMode.HALF_UP));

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
        OrderItemId orderItemId = new OrderItemId(newOrder.getOrderId(), catalog.getCatalogId());
        OrderItem newItem = new OrderItem();
        newItem.setId(orderItemId);
        newItem.setOrder(newOrder);
        newItem.setCatalog(catalog);
        newItem.setQuantity(item.getQuantity());

        //snapshot of the listing at the time of purchase
        newItem.setUnitPrice(catalog.getPrice());
        newItem.setGameName(catalog.getGame().getName());
        newItem.setImageUrl(catalog.getGame().getImageUrl());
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
            throw new BadRequestException("UserId is null");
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
            throw new BadRequestException("User cannot be null");
        }

        if (orderId == null) {
            throw new BadRequestException("Order cannot be null");
        }

        Order order = orderRepo.findByUserIdAndOrderId(userId, orderId).orElseThrow(() -> new NotFoundException("Order cannot be found"));
        return OrderDetailedResponse.from(order);
    }

    /**
     * Gets any order by its id, no matter which user placed it. Admin only.
     *
     * @param orderId the order's id
     * @return the order's details
     * @throws NotFoundException if the order does not exist
     */
    @Transactional
    public OrderDetailedResponse getOrderByIdForAdmin(UUID orderId) {
        Order order = orderRepo.findById(orderId).orElseThrow(() -> new NotFoundException("Order cannot be found"));
        return OrderDetailedResponse.from(order);
    }

    /**
     * Changes an order's shipping status. Admin only.
     *
     * @param orderId the order's id
     * @param status the new shipping status
     * @return the order's details with the new status
     * @throws NotFoundException if the order does not exist
     */
    @Transactional
    public OrderDetailedResponse updateShippingStatus(UUID orderId, ShippingStatus status) {
        Order order = orderRepo.findById(orderId).orElseThrow(() -> new NotFoundException("Order cannot be found"));
        order.setShippingStatus(status);
        return OrderDetailedResponse.from(orderRepo.save(order));
    }

    /**
     * Gets all orders, newest first. Admin only.
     *
     * @param from the start date, or null for no start date
     * @param to the end date, or null for no end date
     * @param pageable the page number and size
     * @return a page of orders
     */
    @Transactional
    public Page<OrderResponse> getAllOrders(LocalDate from, LocalDate to, Pageable pageable) {
        DateBounds bounds = resolveDateBounds(from, to);
        return orderRepo.findByDateGreaterThanEqualAndDateLessThan(bounds.start(), bounds.end(), newestFirst(pageable))
                .map(OrderResponse::from);
    }

    /**
     * Gets a user's orders, newest first. Admin only.
     *
     * @param userId the user's id
     * @param from the start date, or null for no start date
     * @param to the end date, or null for no end date
     * @param pageable the page number and size
     * @return a page of the user's orders
     * @throws NotFoundException if the user does not exist
     */
    @Transactional
    public Page<OrderResponse> getOrdersByUserId(UUID userId, LocalDate from, LocalDate to, Pageable pageable) {
        DateBounds bounds = resolveDateBounds(from, to);
        if (!userRepo.existsById(userId)) {
            throw new NotFoundException("User cannot be found");
        }
        return orderRepo.findByUserIdAndDateGreaterThanEqualAndDateLessThan(
                        userId, bounds.start(), bounds.end(), newestFirst(pageable))
                .map(OrderResponse::from);
    }

    /**
     * Gets the orders that include a catalog listing, newest first. Admin only.
     *
     * @param catalogId the catalog listing's id
     * @param from the start date, or null for no start date
     * @param to the end date, or null for no end date
     * @param pageable the page number and size
     * @return a page of orders
     * @throws NotFoundException if the catalog listing does not exist
     */
    @Transactional
    public Page<OrderResponse> getOrdersByCatalogId(UUID catalogId, LocalDate from, LocalDate to, Pageable pageable) {
        DateBounds bounds = resolveDateBounds(from, to);
        if (!catalogRepo.existsById(catalogId)) {
            throw new NotFoundException("Catalog listing cannot be found");
        }
        return orderRepo.findByCatalogId(catalogId, bounds.start(), bounds.end(), newestFirst(pageable))
                .map(OrderResponse::from);
    }

    /** Used when no start date is given. */
    private static final Instant OPEN_START = Instant.parse("1970-01-01T00:00:00Z");

    /** Used when no end date is given. */
    private static final Instant OPEN_END = Instant.parse("9999-01-01T00:00:00Z");

    /**
     * Turns the from and to dates into start and end times in the store's time zone.
     *
     * @throws BadRequestException if from is after to
     */
    private DateBounds resolveDateBounds(LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BadRequestException("from must be on or before to");
        }
        return new DateBounds(
                from == null ? OPEN_START : storeTimeZone.startOf(from),
                to == null ? OPEN_END : storeTimeZone.endOf(to)
        );
    }

    /** The start and end times of a date filter (end not included). */
    private record DateBounds(Instant start, Instant end) {
    }

    /**
     * Sorts orders by date, newest first. The order id is used as a tie-breaker
     * so the pages stay in the same order.
     */
    private Pageable newestFirst(Pageable pageable) {
        return PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                Sort.by(Sort.Order.desc("date"), Sort.Order.asc("orderId"))
        );
    }


}

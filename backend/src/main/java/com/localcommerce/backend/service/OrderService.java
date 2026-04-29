package com.localcommerce.backend.service;

import com.localcommerce.backend.domain.order.*;
import com.localcommerce.backend.domain.product.Product;
import com.localcommerce.backend.domain.user.User;
import com.localcommerce.backend.dto.order.OrderCheckoutResponseDTO;
import com.localcommerce.backend.dto.order.OrderItemRequestDTO;
import com.localcommerce.backend.dto.order.OrderRequestDTO;
import com.localcommerce.backend.dto.order.OrderResponseDTO;
import com.localcommerce.backend.dto.order.PixPaymentDTO;
import com.localcommerce.backend.exception.BusinessException;
import com.localcommerce.backend.exception.ResourceNotFoundException;
import com.localcommerce.backend.repository.OrderRepository;
import com.localcommerce.backend.repository.OrderSpecification;
import com.localcommerce.backend.repository.ProductRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PaymentService paymentService;

    @Value("${order.min-value}")
    private BigDecimal minOrderValue;

    public BigDecimal getMinOrderValue() {
        return minOrderValue;
    }

    @Transactional
    public OrderCheckoutResponseDTO createOrder(OrderRequestDTO data) {
        Order newOrder = new Order();

        // Check if user is authenticated (Optional for Guest Checkout)
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User user) {
            newOrder.setUser(user);
        }

        // Map basic delivery info from DTO
        newOrder.setClientName(data.clientName());
        newOrder.setClientEmail(data.clientEmail());
        newOrder.setClientPhone(data.clientPhone());
        newOrder.setClientCpf(data.clientCpf());
        newOrder.setAddress(data.address());
        newOrder.setNumber(data.number());
        newOrder.setNeighborhood(data.neighborhood());
        newOrder.setCity(data.city());
        newOrder.setState(data.state());
        newOrder.setCep(data.cep());
        newOrder.setComplement(data.complement());
        newOrder.setPaymentMethod(data.paymentMethod());
        newOrder.setCreatedAt(LocalDateTime.now());

        // Dealing with Payment Method influences status
        if (data.paymentMethod() == PaymentMethod.PIX) {
            newOrder.setStatus(OrderStatus.PENDING);
        } else {
            newOrder.setStatus(OrderStatus.PAID); // PAID symbolizes that the order is ready for processing, even if the
                                                  // actual payment confirmation might come later (e.g., for credit
                                                  // cards).
        }

        // Process Items, calculate Total and update Stock
        BigDecimal totalOrderPrice = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderItemRequestDTO itemDTO : data.items()) {
            Product product = productRepository.findByIdForUpdate(UUID.fromString(itemDTO.productId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

            // Safety Check: Stock validation
            if (product.getStock() < itemDTO.quantity()) {
                throw new BusinessException(
                        "User tried to purchase product, insuficient stock for: " + product.getName());
            }

            // Update Stock
            product.setStock(product.getStock() - itemDTO.quantity());
            productRepository.save(product);

            // Create Order Item
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(newOrder);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemDTO.quantity());
            orderItem.setPriceAtPurchase(product.getPrice());

            BigDecimal itemTotal = product.getPrice().multiply(new BigDecimal(itemDTO.quantity()));
            totalOrderPrice = totalOrderPrice.add(itemTotal);
            orderItems.add(orderItem);
        }

        newOrder.setTotal(totalOrderPrice);
        newOrder.setItems(orderItems);

        if (totalOrderPrice.compareTo(minOrderValue) < 0) {
            throw new BusinessException("O valor mínimo do pedido é R$ " + minOrderValue);
        }

        // Save everything
        Order savedOrder = orderRepository.save(newOrder);

        // Generate tracking token for guest orders (no authentication)
        if (savedOrder.getUser() == null) {
            savedOrder.generateTrackingToken();
            savedOrder = orderRepository.save(savedOrder);
        }

        PixPaymentDTO pixData = null;
        if (savedOrder.getPaymentMethod() == PaymentMethod.PIX) {
            pixData = paymentService.createPixPayment(savedOrder);
            savedOrder.setPaymentId(pixData.paymentId());
            orderRepository.save(savedOrder);
        }

        return new OrderCheckoutResponseDTO(new OrderResponseDTO(savedOrder), pixData);
    }

    public Order getOrderById(UUID id) {
        return orderRepository.findByIdWithItems(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }

    // Get all orders for a specific logged in user
    public List<Order> getOrdersByUser(User user) {
        return orderRepository.findByUserIdWithItems(user.getId());
    }

    // Search for guest orders by email and CPF
    public List<Order> searchGuestOrders(String email, String cpf) {
        return orderRepository.findByClientEmailAndClientCpfGuest(email, cpf);
    }

    // Get order by tracking token (public access for guests)
    public Order getOrderByTrackingToken(String token) {
        return orderRepository.findByTrackingTokenWithItems(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired tracking token"));
    }

    // Validate if a user or guest has access to an order
    public boolean hasAccessToOrder(Order order, User currentUser, String guestEmail, String guestCpf) {
        // If order belongs to a user, check if it's the same user
        if (order.getUser() != null) {
            return currentUser != null && order.getUser().getId().equals(currentUser.getId());
        }
        
        // If order is a guest order, validate email and CPF match
        return guestEmail != null && guestCpf != null && 
               order.getClientEmail().equalsIgnoreCase(guestEmail) && 
               order.getClientCpf().equals(guestCpf);
    }

    // Delete/Cancel Order (With stock restoration)
    @Transactional
    public void deleteOrder(UUID id) {
        Order order = getOrderById(id);

        // Restore stock if the order wasn't already cancelled
        if (order.getStatus() != OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Product product = item.getProduct();
                product.setStock(product.getStock() + item.getQuantity());
                productRepository.save(product);
            }
        }

        orderRepository.delete(order);
    }

    // Update Status (Admin use)
    @Transactional
    public Order updateStatus(UUID id, OrderStatus newStatus) {
        Order order = getOrderById(id);
        order.setStatus(newStatus);
        return orderRepository.save(order);
    }

    // Admin Pagination
    @Transactional(readOnly = true)
    public Page<Order> getAllOrdersPaginated(
            Pageable pageable,
            String customer,
            OrderStatus status,
            LocalDate start,
            LocalDate end) {
        Specification<Order> spec = OrderSpecification.filterOrders(customer, status, start, end);
        // This custom query already applies the desired sorting by status and creation
        // date
        return orderRepository.findAll(spec, pageable);
    }
}
package com.localcommerce.backend.domain.product;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private BigDecimal price;

    private String category;

    private Integer stock;

    // One product can have many images
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductImage> images = new ArrayList<>();

    // Helper method to add images and maintain bidirectional relationship
    public void addImage(ProductImage image) {
        images.add(image);
        image.setProduct(this);
    }

    public String getMainImageUrl() {
        if (images == null || images.isEmpty())
            return null;
        return images.stream()
                .filter(ProductImage::isPrimary)
                .findFirst()
                .orElse(images.get(0))
                .getImageUrl();
    }
}
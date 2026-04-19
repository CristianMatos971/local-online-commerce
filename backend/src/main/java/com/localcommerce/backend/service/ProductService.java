package com.localcommerce.backend.service;

import com.localcommerce.backend.domain.product.Product;
import com.localcommerce.backend.domain.product.ProductImage;
import com.localcommerce.backend.dto.product.ProductResponseDTO;
import com.localcommerce.backend.exception.ExternalServiceException;
import com.localcommerce.backend.exception.ResourceNotFoundException;
import com.localcommerce.backend.mapper.ProductMapper;
import com.localcommerce.backend.repository.ProductRepository;
import com.localcommerce.backend.repository.ProductSpecification;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.*;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final CloudinaryService cloudinaryService;

    public ProductService(ProductRepository productRepository,
            ProductMapper productMapper,
            CloudinaryService cloudinaryService) {
        this.productRepository = productRepository;
        this.productMapper = productMapper;
        this.cloudinaryService = cloudinaryService;
    }

    // Listing - paginated
    public Page<ProductResponseDTO> findAll(int page, int size, String query, String category, BigDecimal minPrice,
            BigDecimal maxPrice) {

        Pageable pageable = PageRequest.of(page, size);

        // Creates dynamic specification based on provided filters
        Specification<Product> spec = ProductSpecification.filterProducts(query, category, minPrice, maxPrice);

        // Searchs using spec
        return productRepository.findAll(spec, pageable).map(productMapper::toDTO);
    }

    public ProductResponseDTO findById(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return productMapper.toDTO(product);
    }

    @Transactional
    public ProductResponseDTO createProduct(String name, BigDecimal price, String description,
            String category, Integer stock, List<MultipartFile> files) {
        Product product = new Product();
        updateProductData(product, name, price, description, category, stock);
        handleFileUploads(product, files);

        return productMapper.toDTO(productRepository.save(product));
    }

    @Transactional
    public ProductResponseDTO updateProduct(UUID id, String name, BigDecimal price, String description,
            String category, Integer stock, List<MultipartFile> files) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found for update with id: " + id));

        updateProductData(product, name, price, description, category, stock);

        if (files != null && !files.isEmpty()) {
            handleFileUploads(product, files);
        }

        return productMapper.toDTO(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found for deletion with id: " + id));

        // TODO: implement a cloudinaryService.deleteImage(imageUrl) to remove images
        // from cloudinary when product is deleted

        productRepository.delete(product);
    }

    // -- PRIVATE HELPERS --

    private void handleFileUploads(Product product, List<MultipartFile> files) {
        if (files == null)
            return;

        for (MultipartFile file : files) {
            try {
                String imageUrl = cloudinaryService.uploadImage(file);

                ProductImage image = new ProductImage();
                image.setImageUrl(imageUrl);
                image.setPrimary(product.getImages().isEmpty());
                product.addImage(image);
            } catch (IOException e) {
                throw new ExternalServiceException("Failed to upload image to Cloudinary: " + e.getMessage());
            }
        }
    }

    private void updateProductData(Product p, String n, BigDecimal pr, String d, String c, Integer s) {
        p.setName(n);
        p.setPrice(pr);
        p.setDescription(d);
        p.setCategory(c);
        p.setStock(s);
    }

}
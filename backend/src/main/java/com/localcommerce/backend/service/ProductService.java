package com.localcommerce.backend.service;

import com.localcommerce.backend.domain.product.Product;
import com.localcommerce.backend.domain.product.ProductImage;
import com.localcommerce.backend.dto.product.ProductResponseDTO;
import com.localcommerce.backend.mapper.ProductMapper;
import com.localcommerce.backend.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.*;
import java.util.*;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    // Directory to store uploaded files
    // this will be replaced with cloud storage in the future
    private final Path root;

    public ProductService(ProductRepository productRepository, ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.productMapper = productMapper;
        try {
            String projectRoot = new File(".").getCanonicalPath();
            if (!projectRoot.endsWith("backend")) {
                this.root = Paths.get(projectRoot, "backend", "uploads");
            } else {
                this.root = Paths.get(projectRoot, "uploads");
            }
            initializeUploadDir();
        } catch (IOException e) {
            throw new RuntimeException("Erro ao localizar diretório do projeto", e);
        }

        initializeUploadDir();
    }

    private void initializeUploadDir() {
        try {
            Path directory = root.toAbsolutePath().normalize();
            if (!Files.exists(directory)) {
                Files.createDirectories(directory);
                System.out.println("Diretório de uploads criado em: " + directory);
            }
        } catch (IOException e) {
            throw new RuntimeException("Não foi possível inicializar a pasta de uploads!", e);
        }
    }

    // Listing - paginated
    public Map<String, Object> findAll(int page, int size, String query) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Product> productPage;

        if (query != null && !query.trim().isEmpty()) {
            productPage = productRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
                    query, query, pageRequest);
        } else {
            productPage = productRepository.findAll(pageRequest);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("products", productMapper.toMinDTOList(productPage.getContent()));
        response.put("currentPage", productPage.getNumber());
        response.put("totalItems", productPage.getTotalElements());
        response.put("totalPages", productPage.getTotalPages());

        return response;
    }

    public ProductResponseDTO findById(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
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
                .orElseThrow(() -> new RuntimeException("Product not found for update with id: " + id));

        updateProductData(product, name, price, description, category, stock);

        if (files != null && !files.isEmpty()) {
            handleFileUploads(product, files);
        }

        return productMapper.toDTO(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found for deletion with id: " + id));

        // Deleting associated images from filesystem
        product.getImages().forEach(img -> {
            try {
                String filename = img.getImageUrl().substring(img.getImageUrl().lastIndexOf("/") + 1);
                Files.deleteIfExists(this.root.resolve(filename));
            } catch (IOException e) {
                System.err.println("Failed to delete file: " + img.getImageUrl());
            }
        });

        productRepository.delete(product);
    }

    // -- PRIVATE HELPERS --

    private void updateProductData(Product p, String n, BigDecimal pr, String d, String c, Integer s) {
        p.setName(n);
        p.setPrice(pr);
        p.setDescription(d);
        p.setCategory(c);
        p.setStock(s);
    }

    private void handleFileUploads(Product product, List<MultipartFile> files) {
        if (files == null)
            return;

        for (MultipartFile file : files) {
            String filename = saveFile(file);
            String imageUrl = "http://localhost:8080/uploads/" + filename;

            ProductImage image = new ProductImage();
            image.setImageUrl(imageUrl);
            image.setPrimary(product.getImages().isEmpty());
            product.addImage(image);
        }
    }

    private String saveFile(MultipartFile file) {
        try {
            String originalFilename = file.getOriginalFilename();
            String extension = "";

            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            String filename = UUID.randomUUID().toString() + extension;
            Files.copy(file.getInputStream(), this.root.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            return filename;
        } catch (Exception e) {
            throw new RuntimeException("Error saving file: " + e.getMessage());
        }
    }
}
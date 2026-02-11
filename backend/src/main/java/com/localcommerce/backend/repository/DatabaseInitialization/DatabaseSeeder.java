package com.localcommerce.backend.repository.DatabaseInitialization;

import com.localcommerce.backend.domain.user.User;
import com.localcommerce.backend.domain.user.UserRole;
import com.localcommerce.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "admin@localcommerce.com";

        if (userRepository.findByEmail(adminEmail) == null) {
            User admin = new User();
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(UserRole.ADMIN);

            userRepository.save(admin);

            System.out.println("#########################################");
            System.out.println("#                                       #");
            System.out.println("#  Default Admin created:               #");
            System.out.println("#  Email: admin@localcommerce.com       #");
            System.out.println("#  Senha: admin123                      #");
            System.out.println("#                                       #");
            System.out.println("#########################################");
        } else {
            System.out.println("LOG:Already exists at database.");
        }
    }
}

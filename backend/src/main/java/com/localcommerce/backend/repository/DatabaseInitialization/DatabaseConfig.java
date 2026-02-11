package com.localcommerce.backend.repository.DatabaseInitialization;

// import org.springframework.boot.CommandLineRunner;
// import org.springframework.context.annotation.Bean;
// import org.springframework.context.annotation.Configuration;
// import org.springframework.jdbc.core.JdbcTemplate;

// @Configuration
// public class DatabaseConfig {

// @Bean
// public CommandLineRunner cleanDatabase(JdbcTemplate jdbcTemplate) {
// return args -> {
// try {
// System.out.println("LOG: Iniciando limpeza seletiva do banco de dados
// (PostgreSQL)...");

// // No PostgreSQL, usamos este comando para desabilitar gatilhos de restrição
// jdbcTemplate.execute("SET session_replication_role = 'replica'");

// // Lista de tabelas
// String[] tables = { "order_items", "orders", "product_images", "products" };

// for (String table : tables) {
// // TRUNCATE com CASCADE limpa a tabela e suas dependências
// jdbcTemplate.execute("TRUNCATE TABLE " + table + " RESTART IDENTITY
// CASCADE");
// }

// // Volta ao estado original
// jdbcTemplate.execute("SET session_replication_role = 'origin'");

// System.out.println("LOG: Tabelas limpas com sucesso! (Usuários
// preservados)");
// } catch (Exception e) {
// System.err.println("ERRO ao limpar banco: " + e.getMessage());
// // Garante que o status volte ao normal mesmo em caso de erro
// jdbcTemplate.execute("SET session_replication_role = 'origin'");
// }
// };
// }
// }
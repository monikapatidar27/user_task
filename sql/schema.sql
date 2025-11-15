CREATE DATABASE codesfortomorrow;
use codesfortomorrow;
CREATE TABLE categories(
    id INT AUTO_INCRETMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,,
    description TEXT NULL
);

CREATE TABLE services(
    id INT AUTO_INCRETMENT PRIMARY KEY,
    category_id NOT NULL,
    name VARCHAR(255) NOT NULL UNIQUE,,
    type ENUM('normal',"VIP") NOT NULL,
    FOREIGN KEY (category_id) REFERENCEs categories(id) ON DELETE CASCADE
);
CREATE TABLE price_options(
    id INT AUTO_INCRETMENT PRIMARY KEY,
    service_id NOT NULL,
    duration VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    type ENUM('Hourly','Weekly','Monthly') NOT NULL,
    FOREIGN KEY (service_id) REFERENCEs services(id) ON DELETE CASCADE
);

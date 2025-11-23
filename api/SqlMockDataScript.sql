SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
ALTER TABLE "ShoppingCarts" NOCHECK CONSTRAINT ALL;
ALTER TABLE "Products" NOCHECK CONSTRAINT ALL;
ALTER TABLE "Suppliers" NOCHECK CONSTRAINT ALL;
ALTER TABLE "Categories" NOCHECK CONSTRAINT ALL;
ALTER TABLE "WalletAccounts" NOCHECK CONSTRAINT ALL;
ALTER TABLE "UserRoles" NOCHECK CONSTRAINT ALL;
ALTER TABLE "Users" NOCHECK CONSTRAINT ALL;
ALTER TABLE "Roles" NOCHECK CONSTRAINT ALL;
ALTER TABLE "Permissions" NOCHECK CONSTRAINT ALL;

DELETE FROM "ShoppingCarts";

-- fabricate-flush

DELETE FROM "Products";

-- fabricate-flush

DELETE FROM "Suppliers";

-- fabricate-flush

DELETE FROM "Categories";

-- fabricate-flush

DELETE FROM "WalletAccounts";

-- fabricate-flush

DELETE FROM "UserRoles";

-- fabricate-flush

DELETE FROM "Users";

-- fabricate-flush

DELETE FROM "Roles";

-- fabricate-flush

DELETE FROM "Permissions";

-- fabricate-flush



BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Categories"')) BEGIN
    SET IDENTITY_INSERT "Categories" ON
  END

BEGIN TRY
INSERT INTO "Categories" ("CategoryID", "CategoryName", "Description") VALUES
(1, 'Books', 'Laptops: Portable computers for work and leisure.'),
(2, 'Sports & Outdoors', 'Audio Equipment: Speakers, headphones, and sound systems.'),
(3, 'Garden & Outdoor', 'Paint & Coatings: Products for surface protection and decoration.'),
(4, 'Grocery & Gourmet Food', 'Treehouse Stays: Unique lodging in elevated structures.'),
(5, 'Automotive', 'Watches: Timepieces for fashion and utility.');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "Categories": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Categories"')) BEGIN
    SET IDENTITY_INSERT "Categories" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Permissions"')) BEGIN
    SET IDENTITY_INSERT "Permissions" ON
  END

BEGIN TRY
INSERT INTO "Permissions" ("PermissionID", "PermissionName", "Description", "CreatedDateTime", "UpdatedDateTime") VALUES
(1, 'View', 'Grants ability to assign roles to other users.', '2024-11-19 10:24:15', '2024-11-28 14:36:17'),
(2, 'Read', 'Allows users to view dashboard analytics and reports.', '2024-11-19 10:33:30', '2024-11-20 20:50:04'),
(3, 'Publish', 'Allows viewing and responding to customer support tickets.', '2024-11-19 10:35:47', '2024-11-19 11:54:53'),
(4, 'Manage Users', 'Permits viewing and editing billing information.', '2024-11-19 10:36:49', '2024-11-26 17:35:47'),
(5, 'Restore Data', 'Allows submission of feedback and bug reports.', '2024-11-19 10:44:22', '2024-11-19 13:57:56'),
(6, 'Execute', 'Enables deletion of obsolete or unwanted records from the database.', '2024-11-19 10:45:29', '2024-11-20 11:45:32'),
(7, 'Download', 'Grants permission to approve or reject submitted requests.', '2024-11-19 10:47:25', '2024-11-27 09:09:33'),
(8, 'Delete', 'Permits creation of new projects within the organization.', '2024-11-19 10:55:33', '2024-11-25 07:46:27'),
(9, 'Access Reports', 'Enables management of mailing lists and email campaigns.', '2024-11-19 11:01:49', '2024-11-27 15:10:29'),
(10, 'Restore', 'Enables management of notification preferences for users.', '2024-11-19 11:10:10', '2024-11-26 01:16:06');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "Permissions": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Permissions"')) BEGIN
    SET IDENTITY_INSERT "Permissions" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Products"')) BEGIN
    SET IDENTITY_INSERT "Products" ON
  END

BEGIN TRY
INSERT INTO "Products" ("ProductID", "CategoryID", "SupplierID", "ProductName", "ProductDescription", "ProductImage", "Price", "DiscountPercentage", "StockQuantity", "IsActive", "CreatedDateTime", "SuppliersSupplierID") VALUES
(1, 1, 7, 'Comfy Slippers', 'Soft and cozy slippers for indoor wear.', '/cuius/causa/haec/finxerat/assecutus/non.keystore', 181.67, 18.16, 182, 0, '2024-11-19 10:24:15', 7),
(2, 2, 1, 'Coconut Chia Seed Pudding', 'Ready-to-eat chia seed pudding made with coconut milk, perfect for breakfast or dessert.', '/rogatiuncula/delectatum/numquidnam/manus/tua/habeatur.xz', 71.66, 7.17, 72, 1, '2024-11-19 10:33:30', 1),
(3, 5, 2, 'Portable Solar Camp Shower', 'Portable solar shower for camping and outdoor use.', '/acute/nihil/ad/notionem.psc1', 46.22, 4.63, 46, 0, '2024-11-19 10:35:47', 2),
(4, 4, 6, 'Gaming Mousepad', 'Oversized gaming mousepad with smooth surface.', '/recteque/et.md', 142.62, 14.26, 143, 1, '2024-11-19 10:36:49', 6),
(5, 3, 5, 'Almond Flour Tortillas', 'Gluten-free tortillas made from almond flour, perfect for various wraps and meals.', '/recordatione/laetetur/meque.bat', 7.33, 0.74, 7, 0, '2024-11-19 10:44:22', 5),
(6, 4, 4, 'Outdoor Sports Backpack', 'Durable backpack designed for hiking and outdoor excursions.', '/idem/etiam/dolorem/saepe/perpetiuntur/pulchraeque.keystore', 72.48, 7.25, 72, 1, '2024-11-19 10:45:29', 4),
(7, 5, 3, 'Digital Wireless Meat Thermometer', 'Bluetooth thermometer that alerts you when your meat is done.', '/ne/movere/hominum/esse.gif', 132.44, 13.24, 132, 0, '2024-11-19 10:47:25', 3),
(8, 1, 4, 'Bluetooth Shower Speaker', 'Water-resistant Bluetooth speaker for showers.', '/probes/eius/a/quo/dissentias/amentur.psd1', 103.39, 10.34, 103, 1, '2024-11-19 10:55:33', 4),
(9, 3, 7, 'Crispy Rice Treats', 'Classic marshmallow treats made with crispy rice.', '/responsum/est/dolorum.7z', 113.98, 11.40, 114, 0, '2024-11-19 11:01:49', 7),
(10, 2, 5, 'Quinoa and Kale Salad Kit', 'Ready-to-eat salad with quinoa and kale, drizzled with vinaigrette.', '/non/legat/nisi/qui/videri.bz2', 108.05, 10.80, 108, 1, '2024-11-19 11:10:10', 5),
(11, 1, 1, 'Laptop Backpack', 'Water-resistant laptop backpack with multiple compartments.', '/nec/necessariae/quarum/filio.pub', 144.31, 14.43, 144, 1, '2024-11-19 11:17:05', 1),
(12, 2, 3, 'Crafting Kit', 'Complete crafting kit for kids and adults.', '/solum/praesentibus/fruuntur/sed/efficiendi.exe', 108.27, 10.83, 108, 0, '2024-11-19 11:25:27', 3),
(13, 5, 2, 'Green Tea Matcha Powder', 'High-quality matcha powder for smoothies and baking.', '/fortunae/modice/cursu.jpeg', 154.52, 15.45, 155, 0, '2024-11-19 11:33:40', 2),
(14, 4, 6, 'Collapsible Pet Dog Bowl', 'Travel-friendly dog bowl that is collapsible for easy storage.', '/cum/istis/quas.tar', 110.57, 11.06, 111, 1, '2024-11-19 11:41:56', 6),
(15, 3, 1, 'Fitness Tracker', 'Track steps, heart rate, and sleep patterns.', '/est/bona.msh1xml', 127.00, 12.70, 127, 1, '2024-11-19 11:48:30', 1);

END TRY
BEGIN CATCH
PRINT 'Error inserting into "Products": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Products"')) BEGIN
    SET IDENTITY_INSERT "Products" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Roles"')) BEGIN
    SET IDENTITY_INSERT "Roles" ON
  END

BEGIN TRY
INSERT INTO "Roles" ("RoleID", "RoleName", "Description", "CreatedDateTime", "UpdatedDateTime", "PermissionID", "PermissionsPermissionID") VALUES
(1, 'Administrator', 'Bonorum voluptatem ex infinito tempore aetatis percipi posse, quam ex hoc percipiatur, quod videamus esse. Beateque vivere nihil aliud sit nisi cum voluptate vivere. Quoniam mihi ea facultas, ut id. Natura cognita levamur superstitione, liberamur mortis metu, non conturbamur ignoratione rerum. Parum vidit, deinde hoc quoque.', '2024-11-19 10:24:15', '2024-11-28 14:36:17', '182', '1'),
(2, 'User', 'Magnos quantaque amoris conspiratione consentientis tenuit amicorum. Sed possunt haec quadam ratione dici non modo quid nobis probaretur, sed etiam cogitemus; infinitio.', '2024-11-19 10:33:30', '2024-11-20 20:50:04', '72', '2'),
(3, 'Owner', 'Dici non modo singulos homines, sed universas familias evertunt, totam etiam labefactant saepe rem publicam.', '2024-11-19 10:35:47', '2024-11-19 11:54:53', '46', '5'),
(4, 'Guest', 'Reperiuntur, ut ad id omnia referri oporteat. Doctissimos summa dissensio, quis alienum putet. Enim nobis, vel dicam aut oratoribus bonis. Ea quidem angusta, quam magnos quantaque amoris.', '2024-11-19 10:36:49', '2024-11-26 17:35:47', '143', '4');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "Roles": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Roles"')) BEGIN
    SET IDENTITY_INSERT "Roles" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"ShoppingCarts"')) BEGIN
    SET IDENTITY_INSERT "ShoppingCarts" ON
  END

BEGIN TRY
INSERT INTO "ShoppingCarts" ("ShoppingCartID", "WalletAccountID", "ProductID", "Quantity", "UnitPrice", "CartStatus", "CreatedDateTime") VALUES
(1, '1', '2', '4', '90.85', 'Pending', '2024-11-19 10:24:15'),
(2, '2', '5', '1', '35.83', 'Active', '2024-11-19 10:33:30'),
(3, '5', '10', '1', '23.10', 'Abandoned', '2024-11-19 10:35:47'),
(4, '4', '13', '3', '71.32', 'Cancelled', '2024-11-19 10:36:49'),
(5, '9', '8', '1', '3.65', 'Delivered', '2024-11-19 10:44:22'),
(6, '6', '1', '1', '36.24', 'On Hold', '2024-11-19 10:45:29'),
(7, '8', '3', '3', '66.22', 'Shipped', '2024-11-19 10:47:25'),
(8, '7', '6', '2', '51.69', 'Processing', '2024-11-19 10:55:33'),
(9, '10', '12', '2', '56.99', 'Returned', '2024-11-19 11:01:49'),
(10, '3', '11', '2', '54.02', 'Completed', '2024-11-19 11:10:10');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "ShoppingCarts": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"ShoppingCarts"')) BEGIN
    SET IDENTITY_INSERT "ShoppingCarts" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Suppliers"')) BEGIN
    SET IDENTITY_INSERT "Suppliers" ON
  END

BEGIN TRY
INSERT INTO "Suppliers" ("SupplierID", "SupplierName", "ContactPerson", "Phone", "Email", "Address", "CreatedDateTime") VALUES
(1, 'Phoenix New Media Limited', 'Feliza Plaide', '(603) 728-0054', 'feliza.plaide@googlemail.com', '13763 Underbrush Trail, Portsmouth, New Hampshire, United States, 00214', '2024-11-19 10:24:15'),
(2, 'CRA International,Inc.', 'Doe Trappe', '(210) 586-7931', 'doe.trappe@gmail.com', '2143 Alcott Avenue, San Antonio, Texas, United States, 78278', '2024-11-19 10:33:30'),
(3, 'HMN Financial, Inc.', 'Sherlocke Simmens', '(801) 802-8189', 'sherlocke.simmens@gmail.com', '83 Sayers Court, Salt Lake City, Utah, United States, 84189', '2024-11-19 10:35:47'),
(4, 'Eiger BioPharmaceuticals, Inc.', 'Mohammed Lagadu', '(915) 716-8550', 'mohammed.lagadu@comcast.net', '10937 Sandalwood Place, El Paso, Texas, United States, 88558', '2024-11-19 10:36:49'),
(5, 'First Trust', 'Gilberto Cowpland', '(817) 283-1384', 'gilberto.cowpland@yahoo.com.br', '203 Martinez Drive, Fort Worth, Texas, United States, 76110', '2024-11-19 10:44:22'),
(6, 'Columbus McKinnon Corporation', 'Starlin Cremin', '(916) 316-9032', 'starlin.cremin@yahoo.com.br', '1563 Joes Street, Sacramento, California, United States, 95865', '2024-11-19 10:45:29'),
(7, 'Gentex Corporation', 'Bailie Hicken', '(408) 789-4303', 'bailie.hicken@yahoo.co.uk', '11898 Bosanquet Avenue, San Jose, California, United States, 95150', '2024-11-19 10:47:25');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "Suppliers": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Suppliers"')) BEGIN
    SET IDENTITY_INSERT "Suppliers" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"UserRoles"')) BEGIN
    SET IDENTITY_INSERT "UserRoles" ON
  END

BEGIN TRY
INSERT INTO "UserRoles" ("UserRoleID", "CreatedDateTime", "UpdatedDateTime", "UserID", "RoleID") VALUES
(1, '2024-11-19 10:24:15', '2024-11-28 14:36:17', '1', '1'),
(2, '2024-11-19 10:33:30', '2024-11-20 20:50:04', '1', '2'),
(3, '2024-11-19 10:35:47', '2024-11-19 11:54:53', '1', '4'),
(19, '2024-11-19 12:15:16', '2024-11-20 21:29:41', '10', '2'),
(20, '2024-11-19 12:17:30', '2024-11-22 08:23:38', '10', '4'),
(4, '2024-11-19 10:36:49', '2024-11-26 17:35:47', '2', '4'),
(5, '2024-11-19 10:44:22', '2024-11-19 13:57:56', '3', '1'),
(6, '2024-11-19 10:45:29', '2024-11-20 11:45:32', '4', '1'),
(7, '2024-11-19 10:47:25', '2024-11-27 09:09:33', '4', '3'),
(8, '2024-11-19 10:55:33', '2024-11-25 07:46:27', '4', '4'),
(9, '2024-11-19 11:01:49', '2024-11-27 15:10:29', '5', '1'),
(10, '2024-11-19 11:10:10', '2024-11-26 01:16:06', '6', '2'),
(11, '2024-11-19 11:17:05', '2024-11-27 15:51:36', '7', '1'),
(12, '2024-11-19 11:25:27', '2024-11-27 12:17:57', '7', '3'),
(13, '2024-11-19 11:33:40', '2024-11-27 13:27:22', '7', '4'),
(14, '2024-11-19 11:41:56', '2024-11-25 16:30:39', '8', '2'),
(15, '2024-11-19 11:48:30', '2024-11-28 01:03:09', '8', '4'),
(16, '2024-11-19 11:57:11', '2024-11-26 16:03:34', '9', '1'),
(17, '2024-11-19 12:04:38', '2024-11-25 10:28:02', '9', '4'),
(18, '2024-11-19 12:10:58', '2024-11-23 04:28:14', '9', '2');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "UserRoles": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"UserRoles"')) BEGIN
    SET IDENTITY_INSERT "UserRoles" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Users"')) BEGIN
    SET IDENTITY_INSERT "Users" ON
  END

BEGIN TRY
INSERT INTO "Users" ("UserID", "Firstname", "Middlename", "Lastname", "IDPassportNumber", "DOB", "EmailAddress", "EthnicGroup", "Gender", "ContactNumber", "Username", "Password", "AccountStatus", "CreatedDateTime") VALUES
(1, 'Feliza', 'Catharine', 'Plaide', '6505048765432', '2002-10-08', 'feliza.plaide@googlemail.com', 'African', 'Female', '0912837465', 'fplaide9359', '$2b$12$Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8', 'Deleted', '2024-11-19 10:24:15'),
(2, 'Doe', 'Leona', 'Trappe', '7006303456789', '1954-09-27', 'doe.trappe@gmail.com', 'Indian', 'Female', '0857263941', 'dtrappe47781', '$2b$12$7gH2kL9pQw3v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8', 'active', '2024-11-19 10:33:30'),
(3, 'Sherlocke', 'Laird', 'Simmens', '6905044567890', '1946-03-23', 'sherlocke.simmens@gmail.com', 'Asian', 'Male', '0536174928', 'ssimmens6826', '$2b$12$Wq8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8', 'Active', '2024-11-19 10:35:47'),
(4, 'Mohammed', 'Ambrosio', 'Lagadu', '7803122345678', '1991-02-01', 'mohammed.lagadu@comcast.net', 'White', 'Male', '0629481735', 'mlagadu38460', '$2b$12$Zp9kQw5v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8', 'deleted', '2024-11-19 10:36:49'),
(5, 'Gilberto', 'Ralf', 'Cowpland', '8608185678901', '1946-09-19', 'gilberto.cowpland@yahoo.com.br', 'Asian', 'Male', '0192837465', 'gcowpland43170', '$2b$12$K1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8', 'deleted', '2024-11-19 10:44:22'),
(6, 'Starlin', 'Guglielma', 'Cremin', '9501012345678', '1952-05-05', 'starlin.cremin@yahoo.com.br', 'African', 'Female', '0482736159', 'scremin52666', '$2b$12$Lp3v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8', 'deleted', '2024-11-19 10:45:29'),
(7, 'Bailie', 'Kristos', 'Hicken', '9902293456789', '1995-01-23', 'bailie.hicken@yahoo.co.uk', 'White', 'Male', '0273648195', 'bhicken40635', '$2b$12$Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8', 'deleted', '2024-11-19 10:47:25'),
(8, 'Bryant', 'Lauren', 'Pawson', '8202298765432', '1982-04-09', 'bryant.pawson@gmx.de', 'Indian', 'Male', '0321654987', 'bpawson46995', '$2b$12$JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8', 'deleted', '2024-11-19 10:55:33'),
(9, 'Adler', 'Nikolos', 'MacIntosh', '9401012345678', '1996-07-21', 'adler.macintosh@hotmail.com', 'African', 'Male', '0987654321', 'amacintosh24108', '$2b$12$Qw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8', 'Suspended', '2024-11-19 11:01:49'),
(10, 'Humberto', 'Saundra', 'Westrey', '7208184567890', '1986-09-22', 'humberto.westrey@gmail.com', 'Indian', 'Male', '0748392016', 'hwestrey18596', '$2b$12$Xy7pL2mQw4v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8Qw1n8vK1JQw2v8', 'Active', '2024-11-19 11:10:10');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "Users": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"Users"')) BEGIN
    SET IDENTITY_INSERT "Users" OFF
  END

END


BEGIN
  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"WalletAccounts"')) BEGIN
    SET IDENTITY_INSERT "WalletAccounts" ON
  END

BEGIN TRY
INSERT INTO "WalletAccounts" ("WalletAccountID", "UserID", "Balance", "TotalDeposits", "TotalSpent", "CreatedDateTime", "LastUpdatedDateTime", "Description") VALUES
(1, '1', '908.38', '1816.73', '1453.40', '2024-11-19 10:24:15', '2024-11-28 14:36:17', 'Bonorum voluptatem ex infinito tempore aetatis percipi posse, quam ex hoc percipiatur, quod videamus esse. Beateque vivere nihil aliud sit nisi cum voluptate vivere. Quoniam mihi ea facultas, ut id. Natura cognita levamur superstitione, liberamur mortis metu, non conturbamur ignoratione rerum. Parum vidit, deinde hoc quoque.'),
(9, '10', '569.89', '1139.77', '911.82', '2024-11-19 11:01:49', '2024-11-27 15:10:29', 'Causa importari putant. Quae autem tanta ex improbis factis ad minuendas. Chrysippe, concessum est nihil desiderare manum, cum ita esset affecta, secundum. Augendas, cum conscientia factorum, tum. Quae qualisque sit, ut tollatur error omnis imperitorum intellegaturque ea, quae sensum.'),
(2, '2', '358.30', '716.61', '573.28', '2024-11-19 10:33:30', '2024-11-20 20:50:04', 'Magnos quantaque amoris conspiratione consentientis tenuit amicorum. Sed possunt haec quadam ratione dici non modo quid nobis probaretur, sed etiam cogitemus; infinitio.'),
(10, '3', '540.24', '1080.48', '864.39', '2024-11-19 11:10:10', '2024-11-26 01:16:06', 'E nostris aliter existimant, quos quidem video minime esse deterritum. Quae. Sit a dolore corporis praesenti futurove seiunctum. Nec vero hoc oratione solum, sed. Res referuntur omnes, fatendum est summum esse bonum quicquam nisi nescio quam illam umbram. Iniuria, quae autem de bene beateque vivendo a Platone disputata sunt.'),
(4, '4', '713.13', '1426.25', '1141.01', '2024-11-19 10:36:49', '2024-11-26 17:35:47', 'Reperiuntur, ut ad id omnia referri oporteat. Doctissimos summa dissensio, quis alienum putet. Enim nobis, vel dicam aut oratoribus bonis. Ea quidem angusta, quam magnos quantaque amoris.'),
(3, '5', '231.05', '462.11', '369.68', '2024-11-19 10:35:47', '2024-11-19 11:54:53', 'Dici non modo singulos homines, sed universas familias evertunt, totam etiam labefactant saepe rem publicam.'),
(6, '6', '362.40', '724.81', '579.84', '2024-11-19 10:45:29', '2024-11-20 11:45:32', 'Animum excruciant et semper sollicitant turbulentaeque sunt.'),
(8, '7', '516.93', '1033.86', '827.09', '2024-11-19 10:55:33', '2024-11-25 07:46:27', 'Occulta quaedam et horrida, de malis Graecis Latine scripta deterius. Quibus ego assentior, cum. Facerem, ante hoc tempus numquam est lucifugi, maledici, monstruosi, alii autem etiam amaret, cotidieque inter. Meam, et eo quidem consilio, tuum iudicium ut cognoscerem, quoniam mihi ea.'),
(7, '8', '662.22', '1324.43', '1059.55', '2024-11-19 10:47:25', '2024-11-27 09:09:33', 'Quae perspexit in hoc ipso vitae spatio amicitiae praesidium. Quantum efficere possimus, molestia liberemus. Ut enim sapientiam, temperantiam, fortitudinem copulatas esse docui. A nobis explicatam esse his litteris arbitramur, in quibus, quantum potuimus, non. Quidem nulli satis eruditi videntur, quibus nostra ignota sunt. An ''Utinam ne.'),
(5, '9', '36.60', '73.23', '58.57', '2024-11-19 10:44:22', '2024-11-19 13:57:56', 'Calere ignem, nivem esse albam, dulce mel. Quorum nihil oportere exquisitis.');

END TRY
BEGIN CATCH
PRINT 'Error inserting into "WalletAccounts": ' + ERROR_MESSAGE();
END CATCH

-- fabricate-flush


  IF EXISTS (SELECT 1  FROM sys.identity_columns WHERE object_id = OBJECT_ID('"WalletAccounts"')) BEGIN
    SET IDENTITY_INSERT "WalletAccounts" OFF
  END

END

BEGIN TRY
ALTER TABLE "ShoppingCarts" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "ShoppingCarts": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "Products" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "Products": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "Suppliers" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "Suppliers": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "Categories" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "Categories": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "WalletAccounts" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "WalletAccounts": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "UserRoles" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "UserRoles": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "Users" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "Users": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "Roles" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "Roles": ' + ERROR_MESSAGE();
END CATCH
BEGIN TRY
ALTER TABLE "Permissions" CHECK CONSTRAINT ALL;
END TRY
BEGIN CATCH
PRINT 'Error enabling constraints on "Permissions": ' + ERROR_MESSAGE();
END CATCH

ALTER TABLE ShoppingCarts DROP CONSTRAINT FK_ShoppingCarts_Products_ProductID;

ALTER TABLE ShoppingCarts ALTER COLUMN ProductID INT NULL;

ALTER TABLE ShoppingCarts
ADD CONSTRAINT FK_ShoppingCarts_Products_ProductID
FOREIGN KEY (ProductID) REFERENCES Products(ProductID);

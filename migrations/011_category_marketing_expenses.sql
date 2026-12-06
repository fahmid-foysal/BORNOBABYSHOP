ALTER TABLE marketing_expenses
  ADD COLUMN category_id BIGINT UNSIGNED NULL AFTER id;

UPDATE marketing_expenses m
JOIN products p ON p.barcode=m.barcode
SET m.category_id=p.category_id
WHERE m.category_id IS NULL;

ALTER TABLE marketing_expenses
  MODIFY category_id BIGINT UNSIGNED NOT NULL,
  MODIFY barcode VARCHAR(100) NULL,
  ADD INDEX idx_marketing_expense_category_created (category_id,created_at),
  ADD CONSTRAINT fk_marketing_expense_category
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT;

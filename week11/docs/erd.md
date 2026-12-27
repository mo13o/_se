# ERD

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : authenticates
  USERS ||--o{ CATEGORIES : owns
  USERS ||--o{ TRANSACTIONS : owns
  CATEGORIES ||--o{ TRANSACTIONS : classifies
  USERS ||--o{ MONTHLY_BUDGETS : sets
  USERS ||--o{ CATEGORY_BUDGETS : sets
  USERS ||--o{ SAVINGS_GOALS : owns
  SAVINGS_GOALS ||--o{ SAVINGS_RECORDS : tracks
  USERS ||--o{ SUBSCRIPTIONS : owns
  SUBSCRIPTIONS ||--o{ SUBSCRIPTION_PAYMENTS : confirms
  TRANSACTIONS ||--o| SUBSCRIPTION_PAYMENTS : records
```

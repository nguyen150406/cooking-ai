# MASTER BRIEF — Household Cooking AI Agent

> Tài liệu này là nguồn sự thật duy nhất (single source of truth) cho việc lập kế hoạch và phát triển dự án.  
> Khi dùng với Codex/Claude/Cursor, hãy yêu cầu model đọc toàn bộ brief này trước khi tạo hoặc cập nhật `PLAN.md`.

---

## 0. NHIỆM VỤ CHO CODING AGENT

Bạn đang đóng vai **Senior Product Engineer + AI Engineer + Software Architect** cho một sản phẩm startup thực tế.

### Việc cần làm trước khi code

1. Đọc toàn bộ brief này.
2. Nếu đang ở trong một repository có sẵn, hãy inspect cấu trúc repo, package/dependency, file config và code hiện tại trước khi lập plan.
3. Tạo hoặc cập nhật một file ở root repository tên:

```text
PLAN.md
```

4. `PLAN.md` phải biến toàn bộ yêu cầu bên dưới thành một kế hoạch triển khai có thể thực hiện được:
   - architecture,
   - modules,
   - database,
   - API,
   - agent/tools,
   - RAG,
   - authentication/authorization,
   - frontend,
   - backend,
   - testing,
   - deployment,
   - milestones,
   - acceptance criteria,
   - task checklist theo thứ tự dependency.
5. Không được tự ý thêm computer vision, live camera, IoT, multi-agent phức tạp hoặc các feature ngoài scope MVP nếu chưa được yêu cầu.
6. Không được để LLM tự làm những nghiệp vụ deterministic như cộng trừ tiền, trừ inventory, timer, unit conversion, permission checking, budget calculation. Những việc này phải do code/backend/tool thực hiện.
7. Nếu có chi tiết chưa được chốt, hãy chọn phương án đơn giản, an toàn, dễ mở rộng nhất và ghi assumption vào `PLAN.md` thay vì chặn tiến độ bằng câu hỏi.
8. Ưu tiên MVP có thể dùng thật, architecture sạch và khả năng mở rộng hơn là demo nhiều AI model.
9. Sau khi tạo `PLAN.md`, chưa triển khai toàn bộ code cho đến khi được yêu cầu rõ ràng. Nếu được yêu cầu bắt đầu implement, hãy làm theo thứ tự milestone trong plan.

---

# 1. TÊN VÀ TẦM NHÌN SẢN PHẨM

Tên làm việc:

```text
Household Cooking AI Agent
```

Đây không phải chỉ là chatbot hỏi công thức.

Sản phẩm là một **trợ lý AI quản lý vòng đời ăn uống của một gia đình**:

```text
Household profile
        +
Pantry / kho thực phẩm
        +
Recipes
        +
Budget
        +
Preferences
        +
Meal history
        ↓
AI Planning
        ↓
Meal Plan
        ↓
Shopping
        ↓
Cooking
        ↓
Inventory Update
        ↓
Feedback
        ↓
Personalization
        ↓
Planning tốt hơn ở vòng sau
```

Giá trị cốt lõi:

- biết gia đình đang có gì,
- biết gia đình thích/không thích gì,
- biết ngân sách,
- biết thực phẩm nào sắp hết hạn,
- đề xuất món phù hợp,
- tạo thực đơn ngày/tuần/tháng,
- cho người dùng chọn và tùy chỉnh trước khi chốt,
- sinh danh sách đi chợ,
- tính chi phí dự kiến và chi phí thực tế,
- hướng dẫn nấu từng bước,
- cập nhật tồn kho sau khi nấu,
- học từ feedback và các thay đổi công thức của gia đình.

---

# 2. MỤC TIÊU SẢN PHẨM

Đây là dự án hướng tới **startup / sản phẩm dùng thật**, không phải một bài demo AI ngắn hạn.

Ưu tiên:

1. UX có ích hàng ngày.
2. Dữ liệu gia đình nhất quán.
3. Agent có tool thật và state thật.
4. Human-in-the-loop.
5. Có thể mở rộng dần sang recommendation/ML nâng cao.
6. Web app trước; mobile có thể làm sau.

---

# 3. PHẠM VI AI ĐÃ CHỐT

## Input

MVP hỗ trợ:

- Text.
- Voice.

Không cần trong MVP:

- camera,
- live video,
- computer vision,
- nhận diện trạng thái món ăn,
- đánh giá thao tác nấu ăn qua video.

## Agent level

Bắt đầu ở mức:

```text
Level 2 — Cooking Agent
LLM + RAG + tools + structured memory
```

Có thể nâng cấp dần trong tương lai nhưng không over-engineer ngay.

---

# 4. CÁC KHẢ NĂNG CỐT LÕI

Sản phẩm phải bao phủ các nhóm chức năng:

### A. Meal recommendation

Đề xuất món dựa trên:

- thực phẩm đang có,
- hạn sử dụng,
- lịch sử món đã ăn,
- sở thích của cả gia đình,
- ngân sách,
- thời gian nấu,
- loại bữa ăn,
- nutrition,
- công thức gia đình,
- feedback lịch sử.

### B. Step-by-step cooking

Mỗi recipe có stages/steps.

Ví dụ:

```text
Step 3 / 8

Áp chảo thịt bò

Ingredients ở stage:
- 300g thịt bò
- 10ml dầu

Instruction:
- Làm nóng chảo.
- Cho thịt vào.

Timer:
90 giây

[Start Timer]
[Previous]
[Done]
```

Người dùng tự bấm `Done` để chuyển bước.

Không cần camera tự phát hiện hoàn thành.

### E. Nutrition

Hệ thống có thể tính:

- calories,
- protein,
- carbohydrate,
- fat,
- serving size,
- tổng nutrition theo món/bữa/ngày.

Không để LLM tự cộng các giá trị này nếu đã có dữ liệu có cấu trúc.

### F. Shopping list

Từ meal plan + pantry hiện tại:

```text
required ingredients
-
available ingredients
=
shopping list
```

Phân loại:

- meat,
- vegetables,
- dairy,
- dry goods,
- condiments,
- other.

Hiển thị estimated total.

### Financial / Budget management

Quản lý:

- ngân sách tuần/tháng,
- số tiền đã chi,
- số tiền còn lại,
- estimated spending,
- actual spending,
- cost của recipe,
- cost của meal plan,
- purchase history,
- forecast nếu giữ meal plan hiện tại.

---

# 5. HOUSEHOLD LÀ ĐƠN VỊ TRUNG TÂM

Data không được thiết kế xoay quanh một cá nhân duy nhất.

Đơn vị chính là:

```text
Household
```

Ví dụ:

```text
Nguyen Family
├── Dad
├── Mom
├── Child A
└── Child B
```

Mỗi household có:

- members,
- pantry,
- budget,
- recipes,
- family recipes,
- preferences,
- purchases,
- meal plans,
- shopping lists,
- cooking sessions,
- feedback history.

Một account có thể tham gia nhiều household trong tương lai.

---

# 6. PHÂN BIỆT USER ACCOUNT VÀ HOUSEHOLD MEMBER

Không được coi hai khái niệm này là một.

## User

Người có tài khoản đăng nhập.

Ví dụ:

```text
Dad
Mom
```

## Household Member

Người được tính vào meal planning nhưng không nhất thiết có tài khoản.

Ví dụ:

```text
Dad
Mom
Child A
Child B
```

Child A có thể chưa bao giờ login nhưng vẫn phải có:

- taste preferences,
- allergy data nếu user nhập,
- serving consideration,
- feedback.

Schema phải hỗ trợ mô hình này.

---

# 7. AUTHENTICATION VÀ AUTHORIZATION

Không tự build password/authentication security từ đầu nếu không có lý do đặc biệt.

Dùng managed auth provider.

Lựa chọn khuyến nghị cho MVP:

```text
Supabase Auth
```

Có thể thay bằng Clerk nếu repo/team có lý do rõ ràng.

MVP login:

- email + password,
- Google Sign-In.

## Core tables

```text
users
households
household_users
household_members
```

### users

```text
id
auth_provider_id
email
display_name
avatar_url
created_at
updated_at
```

### households

```text
id
name
created_by
created_at
updated_at
```

### household_users

Mapping account với household.

```text
user_id
household_id
role
joined_at
```

Role MVP:

```text
OWNER
ADMIN
MEMBER
```

### household_members

```text
id
household_id
linked_user_id nullable
name
age_group nullable
notes nullable
created_at
updated_at
```

## Authorization rule

Mọi resource thuộc household phải kiểm tra:

```text
current_user
+
household membership
+
role/permission
```

Không bao giờ tin `household_id` do LLM tự sinh.

Ví dụ agent gọi:

```text
get_pantry()
```

Backend tự inject:

```text
current_household_id
current_user_id
```

Authorization phải nằm ở backend, không nằm trong prompt.

---

# 8. PANTRY / KHO THỰC PHẨM

Pantry là một module trung tâm.

User có thể nhập thực phẩm bằng:

### MVP

- manual text input,
- voice input.

### Future

- receipt OCR,
- barcode scanning.

Ví dụ user nói:

```text
"Thêm 2 ký ức gà giá 180 nghìn,
1 ký cà chua giá 35 nghìn
và 20 quả trứng giá 60 nghìn."
```

AI/NLP parser chuyển thành structured draft.

UI phải cho user review trước:

```text
Ức gà     2kg      180.000đ
Cà chua   1kg       35.000đ
Trứng     20 quả     60.000đ

Tổng: 275.000đ

[Confirm]
```

Chỉ ghi database sau khi user xác nhận.

---

# 9. INGREDIENT NORMALIZATION

Đây là yêu cầu bắt buộc.

Không lưu nguyên văn mọi alias thành ingredient riêng.

Ví dụ:

```text
ức gà
thịt ức gà
chicken breast
gà phi lê
```

phải có thể map về canonical ingredient:

```text
CHICKEN_BREAST
```

Cần:

```text
ingredients
ingredient_aliases
```

## Unit normalization

Chọn base units.

Solid:

```text
gram
```

Liquid:

```text
milliliter
```

Countable:

```text
piece
```

Ví dụ:

```text
2kg → 2000g
0.5kg → 500g
1L → 1000ml
```

Không để LLM tự tính quantity sau khi dữ liệu đã được parse.

---

# 10. PANTRY LOTS VÀ HẠN SỬ DỤNG

Cùng một ingredient có thể được mua nhiều lần.

Ví dụ:

```text
Chicken breast
├── Lot A
│   quantity = 700g
│   purchase_price = 63k
│   expiry = 29/09
└── Lot B
    quantity = 2000g
    purchase_price = 180k
    expiry = 03/10
```

Khi recipe consume 600g chicken:

ưu tiên:

```text
FEFO — First Expired, First Out
```

Tức lot gần hết hạn hơn được dùng trước.

Pantry lot nên lưu:

```text
id
household_id
ingredient_id
quantity_remaining
base_unit
purchase_quantity
purchase_price
purchase_date
expiry_date nullable
storage_location nullable
source_purchase_item_id nullable
created_at
updated_at
```

---

# 11. EXPIRY INTELLIGENCE

Hệ thống phải có thể:

- hiển thị món sắp hết hạn,
- ưu tiên recipe dùng nguyên liệu đó,
- cảnh báo đồ sắp hỏng,
- tính waste risk.

Ví dụ:

```text
Cà chua còn 1 ngày.
Ức gà còn 2 ngày.
```

Meal Planner nên tăng điểm các recipe dùng các ingredient này.

---

# 12. RECIPE KNOWLEDGE

Nguồn recipe:

```text
Family Recipes
+
Curated Recipe Database
+
RAG
+
Web
```

Priority mặc định:

```text
Family Recipe
>
Curated Internal Recipe
>
Trusted external recipe
>
General web
```

Web là nguồn bổ sung, không phải source duy nhất.

Mỗi recipe cần structured schema:

```text
recipe
├── metadata
├── servings
├── ingredients
├── steps
├── cooking time
├── cuisine
├── meal types
├── tags
├── nutrition
└── source/provenance
```

---

# 13. FAMILY RECIPES VÀ VERSIONING

User có thể tạo recipe riêng.

Ví dụ:

```text
"Cá kho của mẹ"
```

AI được phép đề xuất chỉnh sửa nhưng không được âm thầm overwrite recipe gốc.

Cần versioning:

```text
Recipe
├── V1 original
├── V2 less salty
└── V3 family preferred
```

Người dùng có thể chỉnh thủ công:

```text
30ml nước mắm
→
22ml nước mắm
```

Version mới phải được lưu.

Có thể đánh dấu:

```text
preferred_version
```

---

# 14. RECIPE ADAPTATION

AI có thể đề xuất thay thế dựa trên pantry.

Ví dụ:

```text
Recipe cần:
200ml heavy cream

Pantry:
0 heavy cream
500ml milk
200g butter
```

AI có thể đề xuất:

```text
160ml milk
25g butter
```

Nhưng flow phải là:

```text
AI suggests
→
User reviews
→
User applies
→
Create recipe variant/version
```

Sau khi thay recipe, hệ thống phải recalculate:

- nutrition,
- cost,
- required quantities.

---

# 15. HOUSEHOLD PREFERENCES

Hệ thống phải lưu preference theo:

### Household-level

Ví dụ:

```text
preferred cuisines
average cooking time
avoid repeating dish within N days
default servings
preferred meal types
budget sensitivity
```

### Member-level

Ví dụ:

```text
Dad:
likes fish, beef
dislikes very spicy food

Mom:
prefers less oil

Child A:
likes egg
dislikes broccoli
```

Không chỉ lưu trong chat history.

Phải có structured memory trong PostgreSQL.

---

# 16. MEAL PLANNING

Meal planner là core intelligence.

User có thể yêu cầu:

```text
"Lập thực đơn tối cho gia đình 4 người trong 7 ngày,
ngân sách 1 triệu,
ưu tiên thực phẩm đang có,
không lặp lại món."
```

Planner phải sử dụng:

```text
household preferences
+
member preferences
+
pantry
+
expiry
+
budget
+
recipe database
+
meal history
+
feedback
+
nutrition
```

---

# 17. CANDIDATE-FIRST, HUMAN-IN-THE-LOOP

AI không nên lập một plan cứng ngay lập tức.

Flow mong muốn:

```text
AI generate candidates
        ↓
User chooses / customizes
        ↓
User may lock meals
        ↓
AI optimizes remaining slots
        ↓
Final plan
```

Ví dụ:

```text
Monday Dinner

Option A:
Gà kho gừng
- 35 min
- ~95k
- uses chicken expiring soon

Option B:
Gà xào rau củ
- 25 min
- ~88k

Option C:
Cơm gà
- 40 min
- ~110k

[Choose]
[Show more]
[Custom meal]
```

User có thể:

```text
lock Monday dinner
lock Saturday hotpot
```

AI chỉ optimize các slot còn lại.

---

# 18. USER-CUSTOMIZABLE MEAL SLOTS

Meal schedule phải cấu hình được.

Không hard-code breakfast/lunch/dinner.

User có thể chọn:

```text
Breakfast
Lunch
Dinner
Snack
Custom
```

Meal planner hỗ trợ:

- ngày,
- tuần,
- tháng.

MVP ưu tiên weekly planning tốt trước.

---

# 19. MEAL PLAN SCORING

Không giao toàn bộ optimization cho LLM.

LLM phù hợp cho:

- understanding intent,
- candidate generation,
- recipe adaptation,
- natural-language explanation.

Backend/ranker/optimizer phù hợp cho:

- budget,
- pantry quantities,
- expiration,
- nutrition constraints,
- repeated dishes,
- servings,
- cost.

Có thể bắt đầu bằng rule-based score:

```text
score =
preference_match
+ pantry_utilization
+ expiry_priority
+ nutrition_fit
+ budget_fit
+ variety
- missing_ingredient_penalty
- repetition_penalty
```

Sau này có thể nâng cấp thành recommendation model.

---

# 20. SHOPPING LIST

Sau khi meal plan được chốt:

```text
required ingredients
-
available pantry
=
shopping requirements
```

Phải aggregate trên toàn plan.

Ví dụ:

```text
MEAT
Chicken     800g
Beef        500g

VEGETABLE
Tomato      600g
Carrot      400g

DAIRY
Milk        2L

Estimated total:
427.000đ
```

Shopping item có thể:

- checked,
- quantity edited,
- marked bought,
- actual price entered.

Sau khi purchase được confirm:

```text
shopping item
→
purchase record
→
pantry lot
```

---

# 21. PRICING

Pricing dùng kết hợp.

### MVP

- price user nhập khi mua,
- estimated/reference average price.

### Future

- supermarket/web prices.

Tách hai khái niệm:

```text
estimated cost
actual cost
```

---

# 22. FOOD FINANCE

Hệ thống là cả một household food finance assistant.

Cần hỗ trợ:

```text
Weekly budget
Monthly budget
Spent
Remaining
Estimated committed spend
Actual spend
Forecast
```

Ví dụ:

```text
Monthly budget      6.000.000đ
Spent               3.820.000đ
Planned             1.350.000đ
Forecast remaining    830.000đ
```

Không để LLM tự tính.

---

# 23. COST BASIS CHO NGUYÊN LIỆU

Ví dụ user mua:

```text
500g beef = 140.000đ
```

Recipe dùng:

```text
300g
```

Actual ingredient cost:

```text
300 / 500 * 140.000
= 84.000đ
```

Nếu ingredient được consume từ nhiều pantry lots, tính cost theo lot thực tế được dùng.

---

# 24. PURCHASE LEDGER

Cần purchase history.

Có thể gồm:

```text
purchases
purchase_items
```

Lưu:

```text
store nullable
purchase_date
total_amount
source
receipt_reference nullable
```

Mỗi purchase item:

```text
ingredient
quantity
unit
unit_price/total_price
expiry nullable
```

---

# 25. COOKING MODE

Cooking session có state thật trong backend.

Ví dụ:

```text
recipe_id
recipe_version_id
current_step
status
started_at
completed_at
servings
```

User bấm `Done` để chuyển step.

Timer phải là deterministic app feature.

Không để LLM tự “đếm thời gian”.

Voice có thể đọc instruction.

---

# 26. VOICE UX

MVP nên dùng:

```text
push-to-talk
```

Không cần realtime always-listening.

Flow:

```text
user voice
→
STT
→
text command
→
agent/tool
→
response text
→
optional TTS
```

Ví dụ command:

```text
"Bước tiếp theo."
"Còn bao lâu?"
"Tăng công thức lên 6 người."
"Tôi không có nước mắm."
"Thêm 2kg gà vào kho."
```

---

# 27. FEEDBACK

Sau khi nấu/ăn:

### Recipe-level feedback

```text
1–5 stars
```

### Taste dimensions

Ví dụ:

```text
too salty
too sweet
too spicy
too oily
portion too small
portion too large
```

### Member feedback

Ví dụ:

```text
Dad      5/5
Mom      4/5
Child A  2/5
Child B  4/5
```

Feedback phải ảnh hưởng recommendation tương lai.

---

# 28. PERSONALIZATION

Agent phải học dần:

```text
family prefers less salt
child A dislikes mushroom
dad likes fish
family rarely wants the same dish within 5 days
```

Tách memory:

## Structured memory

PostgreSQL.

Ví dụ:

```text
member preference
budget
default servings
cuisine preference
```

## Semantic memory

Vector search khi thực sự cần.

Ví dụ:

```text
"Gia đình thích vị cá kho giống recipe của bà ngoại,
ít ngọt hơn recipe tiêu chuẩn."
```

Không dùng vector DB để lưu mọi thứ.

---

# 29. RAG ARCHITECTURE

Recipe RAG pipeline:

```text
Recipe sources
    ↓
Clean
    ↓
Normalize
    ↓
Structured metadata extraction
    ↓
Chunk only where useful
    ↓
Embedding
    ↓
PostgreSQL + pgvector
```

Metadata có thể gồm:

```text
cuisine
meal_type
ingredients
cook_time
difficulty
nutrition
diet tags
servings
source quality
```

Retrieval:

```text
metadata filtering
+
semantic vector retrieval
+
optional reranking
```

Không chỉ vector search.

---

# 30. WEB SEARCH

Web dùng khi:

- recipe database không đủ,
- user yêu cầu món cụ thể chưa có,
- cần external recipe/reference.

Khi lấy recipe từ web:

- lưu source/provenance,
- không coi một nguồn bất kỳ là authoritative,
- normalize trước khi dùng,
- user vẫn được review nếu recipe được adapt.

---

# 31. AGENT ARCHITECTURE

MVP dùng:

```text
ONE ORCHESTRATOR AGENT
```

Không dùng multi-agent phức tạp.

Agent có tool calling.

Suggested tools:

```text
get_household_profile()
get_household_members()

get_pantry()
add_pantry_item()
update_pantry_item()
consume_pantry_item()

search_recipes()
get_recipe()
create_family_recipe()
create_recipe_version()
adapt_recipe()

calculate_recipe_nutrition()
calculate_recipe_cost()

generate_meal_candidates()
create_meal_plan()
update_meal_slot()
lock_meal_slot()
optimize_meal_plan()

get_budget()
calculate_budget_status()

generate_shopping_list()
update_shopping_item()
record_purchase()

start_cooking_session()
get_cooking_step()
complete_cooking_step()

record_recipe_feedback()
record_member_feedback()

get_preference_summary()
```

Tool names có thể thay đổi theo codebase nhưng responsibilities phải tương đương.

---

# 32. NGUYÊN TẮC AGENT

Agent chịu trách nhiệm:

```text
understand intent
reason
plan
select tool
explain result
propose alternatives
```

Backend chịu trách nhiệm:

```text
authentication
authorization
validation
unit conversion
inventory updates
budget math
cost math
nutrition math
timer
database transaction
business rules
```

Agent không được trực tiếp mutate DB không qua tool/service layer.

---

# 33. TECH STACK MẶC ĐỊNH

Website trước.

## Frontend

```text
Next.js
TypeScript
Tailwind CSS
```

Có thể dùng component library nếu giúp phát triển nhanh và UI nhất quán.

## Backend

```text
Python
FastAPI
```

## Database

```text
PostgreSQL
```

## Vector Search

```text
pgvector
```

## Authentication

```text
Supabase Auth
```

hoặc compatible managed auth provider nếu repo có sẵn provider khác.

## Object storage

Dùng cho:

- recipe images,
- user uploads,
- receipt images future.

## Redis

Không bắt buộc ngay.

Chỉ thêm khi có use case:

- caching,
- background job state,
- rate limit,
- queue,
- short-lived session state.

---

# 34. KIẾN TRÚC TỔNG THỂ

```text
                     Browser
                 Next.js Web App
                        │
                        ▼
                 FastAPI Backend
                        │
       ┌────────────────┼────────────────┐
       │                │                │
       ▼                ▼                ▼
    Agent           Services        Voice Layer
       │                │
       │         ┌──────┼───────────────┐
       │         │      │      │        │
       │       Pantry Recipe Meal    Finance
       │
       ▼
      LLM
       │
       ▼
   Tool Calling
       │
       ▼
 Business Services
       │
       ▼
 PostgreSQL + pgvector
```

Giữ backend là modular monolith trong MVP.

Không microservice sớm.

---

# 35. BACKEND MODULES

Có thể tổ chức:

```text
app/
├── auth/
├── households/
├── members/
├── ingredients/
├── pantry/
├── recipes/
├── rag/
├── meal_plans/
├── shopping/
├── finance/
├── nutrition/
├── cooking/
├── feedback/
├── preferences/
├── agent/
└── voice/
```

Tên folder có thể khác theo convention của repo.

---

# 36. DATABASE — CORE ENTITIES

`PLAN.md` phải đề xuất schema chi tiết và relationships cho ít nhất:

```text
users
households
household_users
household_members

member_preferences
household_preferences

ingredients
ingredient_aliases

pantry_items
pantry_lots

purchases
purchase_items

budgets
budget_periods

recipes
recipe_versions
recipe_ingredients
recipe_steps
recipe_tags
recipe_embeddings

meal_plans
meal_slots

shopping_lists
shopping_items

cooking_sessions
cooking_session_steps

recipe_feedback
member_feedback

conversation_sessions
semantic_memories
```

Nếu một bảng không cần thiết trong MVP có thể đánh dấu future, nhưng phải giữ domain model hợp lý.

---

# 37. FRONTEND — CORE PAGES

MVP cần plan cho các màn hình:

```text
/auth
/onboarding

/dashboard

/household
/household/members

/pantry

/recipes
/recipes/[id]
/recipes/new
/recipes/[id]/edit

/meal-plan
/meal-plan/[id]

/shopping

/budget

/cook/[sessionId]

/settings
```

Có thể thay URL nếu Next.js structure khác nhưng chức năng phải tương đương.

---

# 38. DASHBOARD

Dashboard nên ưu tiên actionability.

Ví dụ cards:

```text
Tonight's meal
Pantry items expiring soon
This week's budget
Current meal plan
Shopping items remaining
Quick add pantry
Ask Cooking Agent
```

Không biến dashboard thành nơi có quá nhiều analytics trong MVP.

---

# 39. GLOBAL AGENT UI

Website nên có entry point cho AI:

```text
chat / assistant panel
```

Agent luôn có household context hiện tại.

Ví dụ:

```text
"Nhà mình còn gì nấu được tối nay?"
"Đổi món thứ tư sang món cá."
"Ngân sách tuần này còn bao nhiêu?"
"Thêm 2kg gà giá 160k."
```

Các mutation quan trọng phải có confirmation khi thích hợp.

---

# 40. HUMAN-IN-THE-LOOP PRINCIPLES

AI phải:

```text
understand
→
propose
→
user verifies/customizes
→
execute
```

Đặc biệt áp dụng cho:

- pantry voice parsing,
- recipe adaptation,
- meal plan,
- purchases,
- recipe version changes.

Không cần confirm cho mọi read-only action.

---

# 41. TRANSACTIONS VÀ DATA CONSISTENCY

Operations như hoàn thành cooking session có thể cùng lúc:

- mark meal cooked,
- consume pantry lots,
- update cost,
- log history.

Các mutation liên quan phải nằm trong transaction khi cần để tránh half-completed state.

---

# 42. IDEMPOTENCY

Các operation như:

```text
record purchase
complete cooking session
consume pantry
```

phải tránh double submit gây:

```text
trừ kho hai lần
ghi purchase hai lần
```

Plan cần nói rõ strategy idempotency hoặc server-side guards.

---

# 43. SECURITY

Tối thiểu phải plan:

- password handled by auth provider,
- verify JWT/session server-side,
- tenant isolation theo household,
- role authorization,
- input validation,
- rate limiting cho AI endpoints khi cần,
- secrets chỉ ở server,
- không expose LLM API key ở frontend,
- audit/error logs không leak sensitive content,
- sanitization khi ingest web content,
- safe file upload future.

---

# 44. PRIVACY

Household food data có thể chứa preference và health-related dietary info do người dùng tự nhập.

Phải thiết kế:

- data ownership rõ ràng,
- delete/export future-ready,
- không đưa toàn bộ household history vào prompt nếu không cần,
- chỉ lấy context liên quan,
- hạn chế log raw personal conversation nếu không cần.

---

# 45. PERFORMANCE

MVP chưa cần extreme scale.

Nhưng phải:

- paginate large lists,
- index foreign keys,
- index pantry expiry,
- index household scoped queries,
- index recipe metadata/search fields,
- use pgvector index khi dataset đủ lớn,
- avoid loading entire recipe DB vào context.

---

# 46. OBSERVABILITY

Plan nên có:

- structured logs,
- API error logging,
- agent/tool execution logs,
- tool latency,
- LLM token/cost tracking,
- failed parsing visibility,
- optional user-visible retry state.

Không log secrets.

---

# 47. TESTING STRATEGY

## Unit tests

Ưu tiên:

```text
unit conversion
FEFO inventory consumption
recipe cost
budget calculation
shopping aggregation
meal score
permission logic
recipe scaling
```

## Integration tests

```text
auth → household access
purchase → pantry
meal plan → shopping list
cooking completion → pantry deduction
recipe edit → new version
```

## Agent tests

Không chỉ test text output.

Test:

```text
correct tool chosen
correct arguments
authorization context preserved
confirmation required where needed
no mutation on ambiguous parse
```

## E2E

Critical happy path:

```text
signup
→ create household
→ add member
→ add pantry
→ create weekly meal plan
→ choose candidate
→ lock meal
→ generate shopping list
→ record purchase
→ cook recipe
→ complete cooking
→ pantry updated
→ feedback saved
```

---

# 48. MVP DEFINITION

MVP được coi là thành công khi user làm được toàn bộ flow:

```text
1. Sign up / login

2. Create household

3. Add household members

4. Add preferences

5. Add groceries via text or voice

6. Review parsed groceries

7. Confirm into pantry

8. View expiry and pantry quantities

9. Ask AI for a weekly meal plan with budget

10. Receive multiple candidate recipes per slot

11. Choose/customize/lock meals

12. Let AI fill remaining slots

13. Generate final meal plan

14. Generate shopping list

15. See estimated cost

16. Record real purchase price

17. Open a recipe

18. Cook step by step

19. Use timer and optional TTS

20. Mark cooking complete

21. Automatically consume pantry quantities

22. Submit family/member feedback

23. Future suggestions use stored preferences/history
```

Nếu flow này chưa mượt thì không ưu tiên các feature nâng cao.

---

# 49. MVP NON-GOALS

Không build ngay:

```text
live camera
computer vision
food recognition
automatic cooking-state recognition
gesture detection
smart oven control
IoT kitchen control
complex multi-agent system
native mobile app
collaborative filtering model requiring large user base
custom speech model
custom foundation model
```

---

# 50. FUTURE FEATURES

Được ghi trong roadmap nhưng không được làm block MVP.

### V1.x

- receipt OCR,
- barcode scanning,
- supermarket price integration,
- notifications for expiring food,
- richer nutrition dashboard,
- shared real-time shopping list,
- calendar-style meal planner,
- recipe import from URL.

### V2

- learned personalized recipe ranking,
- food waste analytics,
- dynamic price optimization,
- seasonality,
- better family preference modeling,
- smart meal plan optimization,
- mobile app.

### V3 / optional

- computer vision,
- cooking state recognition,
- kitchen devices/IoT.

---

# 51. DEFAULT PRODUCT LOCALE

Primary early market/context:

```text
Vietnam
```

Default:

```text
Currency: VND
Weight: g / kg
Volume: ml / L
Temperature: Celsius
Language: Vietnamese-first
```

Architecture nên i18n-ready, nhưng MVP có thể ưu tiên tiếng Việt.

---

# 52. UX PRINCIPLES

1. User luôn hiểu AI sắp thay đổi dữ liệu gì.
2. Proposal trước, mutation sau cho các action quan trọng.
3. AI explanation ngắn và actionable.
4. Không bắt user chat cho mọi thao tác — vẫn phải có UI form tốt.
5. Chat/voice là interface bổ sung, không phải interface duy nhất.
6. Meal plan phải dễ drag/edit/lock.
7. Pantry phải dễ nhập nhanh.
8. Cooking screen phải tối giản vì người dùng đang nấu.
9. Budget phải dễ hiểu, tránh dashboard tài chính quá phức tạp.
10. Household context hiện tại phải hiển thị rõ.

---

# 53. API DESIGN PRINCIPLES

Dùng RESTful API hoặc convention phù hợp với repo.

Ví dụ conceptual routes:

```text
/auth/...

/households
/households/{id}
/households/{id}/members

/ingredients/search

/pantry
/pantry/lots
/pantry/parse-entry

/recipes
/recipes/{id}
/recipes/{id}/versions
/recipes/search

/meal-plans
/meal-plans/{id}
/meal-plans/{id}/candidates
/meal-plans/{id}/slots/{slotId}
/meal-plans/{id}/optimize

/shopping-lists
/shopping-lists/{id}

/purchases

/budgets
/budgets/status

/cooking-sessions
/cooking-sessions/{id}
/cooking-sessions/{id}/complete-step

/feedback

/agent/chat
/voice/transcribe
/voice/speak
```

Không bắt buộc đúng path trên, nhưng plan phải có API contract rõ.

---

# 54. DOMAIN SERVICES

Business logic không để hết trong API route handler.

Plan nên có services tương đương:

```text
PantryService
IngredientNormalizationService
RecipeService
RecipeAdaptationService
MealPlanningService
MealScoringService
ShoppingService
BudgetService
PurchaseService
NutritionService
CookingService
FeedbackService
PreferenceService
AgentToolService
```

---

# 55. DATA FLOW — ADD GROCERIES

```text
Text/voice
   ↓
STT if voice
   ↓
LLM/parser
   ↓
structured draft
   ↓
ingredient normalization
   ↓
unit normalization
   ↓
validation
   ↓
user confirmation
   ↓
purchase + pantry lots
```

---

# 56. DATA FLOW — WEEKLY PLAN

```text
User request
   ↓
Parse constraints
   ↓
Load household context
   ↓
Load pantry + expiry
   ↓
Retrieve candidate recipes
   ↓
Score candidates
   ↓
Show choices
   ↓
User selects/customizes/locks
   ↓
Optimizer fills remaining slots
   ↓
Calculate cost + nutrition
   ↓
User confirms final plan
   ↓
Generate shopping list
```

---

# 57. DATA FLOW — COOKING

```text
Select planned meal
   ↓
Start cooking session
   ↓
Show step
   ↓
Timer optional
   ↓
User marks step done
   ↓
Next step
   ↓
Complete session
   ↓
Consume pantry via FEFO
   ↓
Record actual usage
   ↓
Ask for feedback
```

---

# 58. DATA FLOW — FEEDBACK LEARNING

```text
Recipe feedback
+
member feedback
+
manual recipe edits
+
meal choices
+
skipped suggestions
    ↓
Preference store
    ↓
Future candidate ranking
```

Không cần ML model ở MVP; có thể dùng weighted/rule-based preference score trước.

---

# 59. ERROR HANDLING

Các case phải được plan:

```text
voice parse ambiguous
unknown ingredient
unit cannot be converted
pantry quantity insufficient
recipe ingredient missing
budget exceeded
nutrition data missing
web recipe unavailable
duplicate purchase submit
cooking session already completed
unauthorized household access
```

Khi parse ambiguous:

không mutate.

Trả structured draft để user sửa.

---

# 60. PLAN.md — FORMAT BẮT BUỘC

`PLAN.md` phải có ít nhất các phần:

```text
# 1. Executive Summary

# 2. Product Goals

# 3. Confirmed Scope

# 4. Non-Goals

# 5. User Roles & Household Model

# 6. Primary User Journeys

# 7. Functional Requirements by Module

# 8. System Architecture

# 9. Frontend Architecture

# 10. Backend Architecture

# 11. Authentication & Authorization

# 12. Database Schema

# 13. Agent Architecture & Tool Contracts

# 14. RAG / Recipe Knowledge Architecture

# 15. Meal Planning & Ranking Logic

# 16. Pantry & FEFO Logic

# 17. Budget / Cost Logic

# 18. Voice Architecture

# 19. API Design

# 20. Security & Privacy

# 21. Testing Strategy

# 22. Observability

# 23. Deployment Strategy

# 24. MVP Milestones

# 25. Future Roadmap

# 26. Risks & Mitigations

# 27. Open Assumptions

# 28. Definition of Done

# 29. Implementation Checklist
```

---

# 61. IMPLEMENTATION CHECKLIST REQUIREMENT

Checklist phải có dependency order.

Ví dụ:

```text
Phase 0 — Repository/Foundation
[ ] project setup
[ ] env config
[ ] database connection
[ ] migrations
[ ] auth provider

Phase 1 — Household
[ ] users
[ ] households
[ ] memberships
[ ] permissions

Phase 2 — Ingredients & Pantry
...

Phase 3 — Recipes & RAG
...

Phase 4 — Meal Planning
...

Phase 5 — Finance & Shopping
...

Phase 6 — Cooking
...

Phase 7 — Voice
...

Phase 8 — Feedback & Personalization
...

Phase 9 — Hardening
[ ] tests
[ ] logging
[ ] security
[ ] deploy
```

Mỗi task lớn nên có:

- goal,
- files/modules likely affected,
- dependencies,
- acceptance criteria.

---

# 62. DEFINITION OF DONE CHO MỖI MODULE

Không ghi task kiểu:

```text
"Build pantry"
```

Phải có criteria.

Ví dụ:

```text
Pantry module DONE khi:

- user thêm item bằng form được,
- text parse ra draft được,
- quantity normalize được,
- lot được tạo sau confirm,
- expiry được lưu,
- list được filter theo household,
- unauthorized user bị 403,
- FEFO consume có unit test,
- UI hiển thị low stock/expiry cơ bản.
```

---

# 63. ARCHITECTURE PRINCIPLES PHẢI GIỮ

```text
Household-centric
Human-in-the-loop
LLM as orchestrator, not calculator
Structured data first
Deterministic business logic in backend
One agent before multi-agent
Modular monolith before microservices
Version recipes instead of overwrite
FEFO inventory
Estimated cost != actual cost
User account != household member
Authorization enforced server-side
RAG + metadata, not vector-only
MVP before advanced ML
```

---

# 64. CÁCH CODING AGENT NÊN RA QUYẾT ĐỊNH

Khi có nhiều implementation options:

1. ưu tiên đơn giản,
2. dễ test,
3. ít coupling,
4. dễ thay LLM provider,
5. không khóa chặt vào một model,
6. business logic độc lập với prompt,
7. schema đủ mở rộng nhưng không over-engineered.

---

# 65. LLM PROVIDER ABSTRACTION

Không để domain code phụ thuộc chặt vào một provider.

Nên có abstraction kiểu:

```text
LLMClient
EmbeddingClient
SpeechToTextClient
TextToSpeechClient
```

Model/provider cụ thể có thể cấu hình bằng environment.

---

# 66. PROMPT MANAGEMENT

System prompt/tool descriptions phải:

- versioned,
- không hard-code khắp codebase,
- có test cases cho structured output,
- có schema validation,
- retry/fallback hợp lý khi JSON không hợp lệ.

---

# 67. STRUCTURED OUTPUT

Mọi use case cần parse vào DB phải dùng structured schema.

Ví dụ pantry voice parse:

```json
{
  "items": [
    {
      "ingredient_name": "ức gà",
      "quantity": 2,
      "unit": "kg",
      "price": 180000
    }
  ],
  "requires_confirmation": true
}
```

Không parse business-critical data từ prose bằng regex mong manh nếu có thể tránh.

---

# 68. AGENT SAFETY AGAINST HALLUCINATION

Nếu agent không biết:

- actual price,
- pantry quantity,
- allergy/preference,
- nutrition,
- recipe source,

thì phải gọi tool hoặc nói thiếu dữ liệu.

Không được invent dữ liệu rồi ghi database.

---

# 69. WEB/EXTERNAL DATA TRUST

Dữ liệu web có thể sai.

External recipe/prices phải có:

```text
source
retrieved_at
confidence/provenance where useful
```

External price nên được coi là estimate trừ khi là actual purchase do user confirm.

---

# 70. FINAL PRODUCT LOOP

Toàn bộ product phải giữ được loop này:

```text
      HOUSEHOLD STATE
            │
    ┌───────┼────────┐
    │       │        │
 Pantry  Finance  Preferences
    │       │        │
    └───────┼────────┘
            ↓
       AI PLANNING
            ↓
        MEAL PLAN
            ↓
   ┌────────┼─────────┐
   ↓        ↓         ↓
Shopping  Cooking  Feedback
   │        │         │
   └────────┴─────────┘
            ↓
      HOUSEHOLD STATE
```

Nếu một feature mới không đóng góp rõ vào loop này, không ưu tiên trong MVP.

---

# 71. OUTPUT CUỐI CÙNG MONG MUỐN TỪ CODING AGENT

Sau khi đọc brief:

1. Inspect repo nếu có.
2. Tạo `PLAN.md`.
3. Plan phải cụ thể đến mức một coding agent khác có thể bắt đầu implement phase 0 và phase 1 mà không cần hiểu lại product từ đầu.
4. Ghi rõ:
   - decisions,
   - assumptions,
   - data model,
   - module boundaries,
   - API boundaries,
   - tool contracts,
   - milestone order,
   - tests,
   - acceptance criteria.
5. Không code đại trà trước khi plan được hoàn thành.
6. Không bỏ qua các requirement household/pantry/budget/human-in-the-loop.
7. Luôn coi brief này là source of truth nếu code hiện tại và product idea chưa thống nhất; nếu có conflict với codebase, ghi conflict và migration strategy trong plan.

---

# 72. TÓM TẮT MỘT CÂU

Xây một **Vietnamese-first household food operating system có AI agent**, nơi AI giúp một gia đình quản lý pantry, preferences, recipes, nutrition, meal planning, shopping, food budget, cooking workflow và feedback trong một vòng lặp có state thật, với user luôn giữ quyền lựa chọn và xác nhận các quyết định quan trọng.

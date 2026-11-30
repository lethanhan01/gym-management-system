-- ============================================================================
-- RoGym Mock Data: Giáo án Dinh dưỡng (trainer.minh@gym.local -> ntruong6532@gmail.com)
-- Chế độ: Strict Skip-if-exists (Idempotent, an toàn khi chạy lại nhiều lần).
-- Phạm vi ghi: CHỈ ghi vào 4 bảng:
--   1. public.nutrition_plans
--   2. public.nutrition_plan_meals
--   3. public.nutrition_plan_meal_items
--   4. public.member_nutrition_plans
-- Điều kiện tiên quyết (phải chạy trước):
--   - server/prisma/sql/20261128_chat_flex_and_nutrition.sql
--   - server/prisma/sql/20261130_nutrition_meal_items.sql
-- ============================================================================

BEGIN;

DO $$
DECLARE
  v_today_vn             DATE := (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;

  -- Thông tin tài khoản PT & Hội viên
  v_trainer_user_id      BIGINT;
  v_trainer_user_status  TEXT;
  v_trainer_staff_id     BIGINT;

  v_member_user_id       BIGINT;
  v_member_user_status   TEXT;
  v_member_id            BIGINT;
  v_primary_trainer_id   BIGINT;

  -- Biến chẩn đoán Pre-flight (Read-only)
  v_active_pt_sub_count  INTEGER := 0;
  v_trainer_perm_count   INTEGER := 0;
  v_member_perm_count    INTEGER := 0;
  v_has_progress         BOOLEAN := FALSE;

  -- ID 3 giáo án mock
  v_plan1_id             BIGINT;
  v_plan2_id             BIGINT;
  v_plan3_id             BIGINT;

  v_plan1_name CONSTANT  VARCHAR(120) := 'Thực đơn Giảm mỡ Giữ cơ 7 ngày';
  v_plan2_name CONSTANT  VARCHAR(120) := 'Thực đơn Tăng cơ Sạch Hằng ngày';
  v_plan3_name CONSTANT  VARCHAR(120) := 'Thực đơn Duy trì Vóc dáng (Bản nháp)';

  -- Biến duyệt chèn meals & items
  v_has_meals            BOOLEAN;
  v_meal_id              BIGINT;
  v_plan_rec             RECORD;
  v_meal_rec             RECORD;
  v_replaced_count       INTEGER := 0;
BEGIN
  -- --------------------------------------------------------------------------
  -- 1. PRE-FLIGHT SCHEMA CHECK (Fail-fast)
  -- --------------------------------------------------------------------------
  IF to_regclass('public.nutrition_plans') IS NULL
     OR to_regclass('public.nutrition_plan_meals') IS NULL
     OR to_regclass('public.member_nutrition_plans') IS NULL THEN
    RAISE EXCEPTION
      'Thiếu bảng schema dinh dưỡng. Vui lòng chạy server/prisma/sql/20261128_chat_flex_and_nutrition.sql trước.';
  END IF;

  IF to_regclass('public.nutrition_plan_meal_items') IS NULL THEN
    RAISE EXCEPTION
      'Thiếu bảng public.nutrition_plan_meal_items. Vui lòng chạy server/prisma/sql/20261130_nutrition_meal_items.sql trước.';
  END IF;

  -- --------------------------------------------------------------------------
  -- 2. TRA CỨU TÀI KHOẢN PT & HỘI VIÊN (Fail-fast)
  -- --------------------------------------------------------------------------
  SELECT u.user_id, u.status::text, s.staff_id
  INTO v_trainer_user_id, v_trainer_user_status, v_trainer_staff_id
  FROM public.users u
  JOIN public.staff s ON s.user_id = u.user_id AND s.deleted_at IS NULL
  WHERE COALESCE(u.email_normalized, LOWER(u.email)) = 'trainer.minh@gym.local'
    AND u.deleted_at IS NULL
  LIMIT 1;

  IF v_trainer_staff_id IS NULL THEN
    RAISE EXCEPTION
      'Không tìm thấy tài khoản PT hợp lệ (users + staff, deleted_at IS NULL) cho email: trainer.minh@gym.local';
  END IF;

  SELECT u.user_id, u.status::text, m.member_id, m.primary_trainer_id
  INTO v_member_user_id, v_member_user_status, v_member_id, v_primary_trainer_id
  FROM public.users u
  JOIN public.members m ON m.user_id = u.user_id AND m.deleted_at IS NULL
  WHERE COALESCE(u.email_normalized, LOWER(u.email)) = 'ntruong6532@gmail.com'
    AND u.deleted_at IS NULL
  LIMIT 1;

  IF v_member_id IS NULL THEN
    RAISE EXCEPTION
      'Không tìm thấy tài khoản Hội viên hợp lệ (users + members, deleted_at IS NULL) cho email: ntruong6532@gmail.com';
  END IF;

  RAISE NOTICE '[INFO] Đã định danh PT trainer.minh@gym.local (user_id=%, staff_id=%) và Member ntruong6532@gmail.com (user_id=%, member_id=%). Ngày VN: %',
    v_trainer_user_id, v_trainer_staff_id, v_member_user_id, v_member_id, v_today_vn;

  -- --------------------------------------------------------------------------
  -- 3. 5 KIỂM TRA CHẨN ĐOÁN READ-ONLY (Chỉ RAISE NOTICE, không sửa bảng khác)
  -- --------------------------------------------------------------------------
  -- Check #1: Trạng thái tài khoản
  IF v_trainer_user_status <> 'active' THEN
    RAISE NOTICE '[WARN #1] Tài khoản PT trainer.minh@gym.local đang có users.status = "%" (cần "active" để đăng nhập).', v_trainer_user_status;
  END IF;
  IF v_member_user_status <> 'active' THEN
    RAISE NOTICE '[WARN #1] Tài khoản Member ntruong6532@gmail.com đang có users.status = "%" (cần "active" để đăng nhập).', v_member_user_status;
  END IF;

  -- Check #2: primary_trainer_id
  IF v_primary_trainer_id IS DISTINCT FROM v_trainer_staff_id THEN
    RAISE NOTICE '[WARN #2] members.primary_trainer_id của member_id=% hiện là %, chưa khớp staff_id=% của trainer.minh@gym.local. Tab Dinh dưỡng học viên & Chat sẽ trả 403 TRAINER_NOT_ASSIGNED nếu chưa liên kết PT chính.',
      v_member_id, COALESCE(v_primary_trainer_id::text, 'NULL'), v_trainer_staff_id;
  END IF;

  -- Check #3: Gói PT active còn hạn
  SELECT COUNT(*)
  INTO v_active_pt_sub_count
  FROM public.subscriptions sub
  JOIN public.packages pkg ON pkg.package_id = sub.package_id AND pkg.deleted_at IS NULL
  WHERE sub.member_id = v_member_id
    AND sub.status = 'active'
    AND sub.deleted_at IS NULL
    AND sub.end_date >= v_today_vn
    AND pkg.includes_pt = TRUE;

  IF v_active_pt_sub_count = 0 THEN
    RAISE NOTICE '[WARN #3] Member ntruong6532@gmail.com (member_id=%) chưa có gói tập kèm PT active còn hạn (>= %). Thao tác gửi tư vấn trong /trainer/chat sẽ báo 400 NO_ACTIVE_PT_SUBSCRIPTION.',
      v_member_id, v_today_vn;
  END IF;

  -- Check #4: Quyền RBAC nutrition_plan.*
  SELECT COUNT(DISTINCT p.code)
  INTO v_trainer_perm_count
  FROM public.user_groups ug
  JOIN public.groups g ON g.group_id = ug.group_id AND g.deleted_at IS NULL
  JOIN public.group_permissions gp ON gp.group_id = g.group_id
  JOIN public.permissions p ON p.permission_id = gp.permission_id
  WHERE ug.user_id = v_trainer_user_id
    AND p.code IN ('nutrition_plan.read', 'nutrition_plan.create', 'nutrition_plan.update', 'nutrition_plan.delete');

  IF v_trainer_perm_count < 4 THEN
    RAISE NOTICE '[WARN #4] PT trainer.minh@gym.local mới có %/4 quyền RBAC nutrition_plan.*. Kiểm tra lại 20261128_chat_flex_and_nutrition.sql hoặc nhóm trainer.',
      v_trainer_perm_count;
  END IF;

  SELECT COUNT(DISTINCT p.code)
  INTO v_member_perm_count
  FROM public.user_groups ug
  JOIN public.groups g ON g.group_id = ug.group_id AND g.deleted_at IS NULL
  JOIN public.group_permissions gp ON gp.group_id = g.group_id
  JOIN public.permissions p ON p.permission_id = gp.permission_id
  WHERE ug.user_id = v_member_user_id
    AND p.code = 'nutrition_plan.read';

  IF v_member_perm_count < 1 THEN
    RAISE NOTICE '[WARN #4] Member ntruong6532@gmail.com chưa có quyền RBAC nutrition_plan.read. Trang /member/nutrition có thể trả 403.';
  END IF;

  -- Check #5: Bản ghi member_progress mới nhất
  SELECT EXISTS (
    SELECT 1 FROM public.member_progress
    WHERE member_id = v_member_id AND deleted_at IS NULL
  )
  INTO v_has_progress;

  IF NOT v_has_progress THEN
    RAISE NOTICE '[WARN #5] Member ntruong6532@gmail.com chưa có bản ghi member_progress nào. Modal Tư vấn dinh dưỡng trong Chat sẽ hiển thị trạng thái chưa có cân nặng / BMI.';
  END IF;

  -- --------------------------------------------------------------------------
  -- 4. TẠO 3 GIÁO ÁN DINH DƯỠNG (Skip-if-exists theo creator_staff_id + name)
  -- --------------------------------------------------------------------------
  -- Plan #1: weekly + active
  SELECT plan_id INTO v_plan1_id
  FROM public.nutrition_plans
  WHERE creator_staff_id = v_trainer_staff_id
    AND name = v_plan1_name
    AND deleted_at IS NULL
  ORDER BY plan_id ASC
  LIMIT 1;

  IF v_plan1_id IS NULL THEN
    INSERT INTO public.nutrition_plans (
      creator_staff_id, name, description, goal_type, schedule_mode,
      target_calories, target_protein_g, target_carbs_g, target_fat_g, target_water_ml,
      status, created_at, updated_at
    ) VALUES (
      v_trainer_staff_id,
      v_plan1_name,
      'Thực đơn cắt giảm năng lượng kiểm soát (thâm hụt nhẹ), giàu đạm và chất xơ giúp giảm mỡ bền vững, giữ khối cơ nạc suốt 7 ngày T2–CN. Ngày tập (T2–T6) bổ sung bữa sau tập; cuối tuần (T7–CN) xoay sang bữa phụ sáng phục hồi.',
      'fat_loss'::public.nutrition_goal_type,
      'weekly'::public.nutrition_schedule_mode,
      1900, 155, 195, 55, 2500,
      'active'::public.nutrition_plan_status,
      NOW() - INTERVAL '7 days',
      NOW() - INTERVAL '1 hour'
    )
    RETURNING plan_id INTO v_plan1_id;
    RAISE NOTICE '[SEED] Đã tạo Plan #1 (plan_id=%): %', v_plan1_id, v_plan1_name;
  ELSE
    RAISE NOTICE '[SKIP] Plan #1 đã tồn tại (plan_id=%): %', v_plan1_id, v_plan1_name;
  END IF;

  -- Plan #2: daily + active
  SELECT plan_id INTO v_plan2_id
  FROM public.nutrition_plans
  WHERE creator_staff_id = v_trainer_staff_id
    AND name = v_plan2_name
    AND deleted_at IS NULL
  ORDER BY plan_id ASC
  LIMIT 1;

  IF v_plan2_id IS NULL THEN
    INSERT INTO public.nutrition_plans (
      creator_staff_id, name, description, goal_type, schedule_mode,
      target_calories, target_protein_g, target_carbs_g, target_fat_g, target_water_ml,
      status, created_at, updated_at
    ) VALUES (
      v_trainer_staff_id,
      v_plan2_name,
      'Mẫu thực đơn tăng cơ sạch (lean bulk) áp dụng hằng ngày với 5 bữa chia đều năng lượng quanh buổi tập (trước tập và sau tập), tối ưu tổng hợp đạm và phục hồi glycogen.',
      'muscle_gain'::public.nutrition_goal_type,
      'daily'::public.nutrition_schedule_mode,
      2600, 180, 300, 75, 3000,
      'active'::public.nutrition_plan_status,
      NOW() - INTERVAL '35 days',
      NOW() - INTERVAL '2 hours'
    )
    RETURNING plan_id INTO v_plan2_id;
    RAISE NOTICE '[SEED] Đã tạo Plan #2 (plan_id=%): %', v_plan2_id, v_plan2_name;
  ELSE
    RAISE NOTICE '[SKIP] Plan #2 đã tồn tại (plan_id=%): %', v_plan2_id, v_plan2_name;
  END IF;

  -- Plan #3: daily + draft
  SELECT plan_id INTO v_plan3_id
  FROM public.nutrition_plans
  WHERE creator_staff_id = v_trainer_staff_id
    AND name = v_plan3_name
    AND deleted_at IS NULL
  ORDER BY plan_id ASC
  LIMIT 1;

  IF v_plan3_id IS NULL THEN
    INSERT INTO public.nutrition_plans (
      creator_staff_id, name, description, goal_type, schedule_mode,
      target_calories, target_protein_g, target_carbs_g, target_fat_g, target_water_ml,
      status, created_at, updated_at
    ) VALUES (
      v_trainer_staff_id,
      v_plan3_name,
      'Bản nháp thực đơn giữ cân bằng năng lượng sau giai đoạn giảm mỡ. Hiện mới soạn bữa sáng và bữa trưa để PT tiếp tục bổ sung bữa phụ/tối và kích hoạt trong Builder.',
      'maintenance'::public.nutrition_goal_type,
      'daily'::public.nutrition_schedule_mode,
      2100, 145, 235, 65, 2200,
      'draft'::public.nutrition_plan_status,
      NOW() - INTERVAL '2 days',
      NOW() - INTERVAL '3 hours'
    )
    RETURNING plan_id INTO v_plan3_id;
    RAISE NOTICE '[SEED] Đã tạo Plan #3 (plan_id=%): %', v_plan3_id, v_plan3_name;
  ELSE
    RAISE NOTICE '[SKIP] Plan #3 đã tồn tại (plan_id=%): %', v_plan3_id, v_plan3_name;
  END IF;

  -- --------------------------------------------------------------------------
  -- 5. BẢNG TẠM CHỨA 35 BỮA ĂN & 108 DÒNG THỰC PHẨM (Tự hủy khi kết thúc TX)
  -- --------------------------------------------------------------------------
  CREATE TEMP TABLE tmp_seed_meals (
    meal_key    TEXT PRIMARY KEY,
    plan_id     BIGINT NOT NULL,
    day_of_week INTEGER,
    meal_type   public.nutrition_meal_type NOT NULL,
    order_index INTEGER NOT NULL,
    name        VARCHAR(120) NOT NULL,
    portion     VARCHAR(120) NOT NULL,
    calories    INTEGER NOT NULL,
    protein_g   INTEGER NOT NULL,
    carbs_g     INTEGER NOT NULL,
    fat_g       INTEGER NOT NULL,
    notes       TEXT
  ) ON COMMIT DROP;

  CREATE TEMP TABLE tmp_seed_meal_items (
    meal_key    TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    food_name   VARCHAR(120) NOT NULL,
    quantity    DECIMAL(8, 2) NOT NULL,
    unit        VARCHAR(30) NOT NULL
  ) ON COMMIT DROP;

  -- === PLAN #1: 28 bữa (T2..CN, mỗi ngày khớp đúng 1900 kcal / 155P / 195C / 55F) ===
  INSERT INTO tmp_seed_meals VALUES
    -- Thứ 2 (day_of_week = 1)
    ('p1_d1_m1', v_plan1_id, 1, 'breakfast',    1, 'Yến mạch sữa tươi & trứng ốp la', '60g Yến mạch cán dẹt + 200ml Sữa tươi tách béo + 2 quả Trứng gà ốp la', 460, 28, 52, 15, '07:00 – Dùng ít dầu oliu (5ml) khi chiên trứng, ăn kèm 1 nhúm hạt chia.'),
    ('p1_d1_m2', v_plan1_id, 1, 'lunch',        2, 'Ức gà áp chảo, cơm gạo lứt & bông cải', '180g Ức gà phi lê áp chảo + 150g Cơm gạo lứt + 150g Bông cải xanh luộc', 580, 54, 58, 14, '12:00 – Ướp gà với tiêu, tỏi, chanh; luộc bông cải giữ độ giòn.'),
    ('p1_d1_m3', v_plan1_id, 1, 'post_workout', 3, 'Whey Protein & chuối chín', '1 muỗng Whey Protein + 1 quả Chuối chín', 265, 26, 34, 3, '17:30 – Uống trong vòng 30 phút sau buổi tập tạ để phục hồi cơ.'),
    ('p1_d1_m4', v_plan1_id, 1, 'dinner',       4, 'Cá hồi nướng, khoai lang & salad rau xanh', '160g Cá hồi phi lê nướng + 150g Khoai lang luộc + 120g Salad rau xanh', 595, 47, 51, 23, '19:30 – Nướng nồi chiên không dầu 180°C trong 12 phút, rưới dầu giấm nhẹ.'),

    -- Thứ 3 (day_of_week = 2)
    ('p1_d2_m1', v_plan1_id, 2, 'breakfast',    1, 'Bánh mì nguyên cám, trứng luộc & quả bơ', '2 lát Bánh mì nguyên cám + 2 quả Trứng gà luộc + 50g Quả bơ chín', 465, 25, 44, 21, '07:00 – Uống kèm 1 ly cà phê đen không đường hoặc trà xanh ấm.'),
    ('p1_d2_m2', v_plan1_id, 2, 'lunch',        2, 'Thịt thăn bò xào bông cải & cơm trắng', '170g Thịt thăn bò nạc + 160g Cơm trắng + 150g Bông cải xanh', 600, 52, 64, 15, '12:00 – Xào nhanh lửa lớn với 5ml dầu oliu để giữ độ mềm của bò.'),
    ('p1_d2_m3', v_plan1_id, 2, 'post_workout', 3, 'Sữa chua Hy Lạp, Whey & táo xanh', '150g Sữa chua Hy Lạp không đường + 20g Whey Protein + 1 quả Táo xanh', 295, 30, 37, 3, '17:30 – Bổ sung đạm nhanh và carb nhẹ sau buổi tập chân nặng.'),
    ('p1_d2_m4', v_plan1_id, 2, 'dinner',       4, 'Tôm hấp sả, miến dong trộn & dưa leo', '200g Tôm sú hấp sả + 120g Miến dong chín + 150g Dưa leo & rau trộn', 540, 48, 50, 16, '19:30 – Trộn miến với 1 thìa dầu mè (10ml), hành ngò và nước tương ít muối.'),

    -- Thứ 4 (day_of_week = 3)
    ('p1_d3_m1', v_plan1_id, 3, 'breakfast',    1, 'Phở gà ức ít bánh & nhiều hành rau', '150g Ức gà xé bỏ da + 120g Bánh phở tươi + 80g Giá đỗ & rau thơm', 455, 42, 48, 10, '07:00 – Bỏ da gà, hạn chế nước béo, thêm nhiều giá đỗ và chanh tươi.'),
    ('p1_d3_m2', v_plan1_id, 3, 'lunch',        2, 'Cá basa phi lê nướng nghệ & cơm gạo lứt', '180g Cá basa phi lê nướng nghệ + 150g Cơm gạo lứt + 150g Rau muống luộc', 585, 42, 60, 19, '12:00 – Nướng giấy bạc không thêm mỡ, ăn kèm rau muống luộc.'),
    ('p1_d3_m3', v_plan1_id, 3, 'post_workout', 3, 'Whey Protein & bánh gạo lứt mật ong', '1 muỗng Whey Protein + 3 cái Bánh gạo lứt + 10g Mật ong nguyên chất', 280, 26, 38, 3, '17:30 – Nạp nhanh năng lượng và phục hồi cơ lưng sau tập.'),
    ('p1_d3_m4', v_plan1_id, 3, 'dinner',       4, 'Ức gà xào nấm hương, đậu phụ & khoai lang', '150g Ức gà phi lê + 100g Đậu phụ trắng + 150g Khoai lang nướng + 80g Nấm hương tươi', 580, 45, 49, 23, '19:30 – Xào cùng 10ml dầu oliu, ăn trước giờ ngủ ít nhất 2 tiếng.'),

    -- Thứ 5 (day_of_week = 4)
    ('p1_d4_m1', v_plan1_id, 4, 'breakfast',    1, 'Trứng cuộn rau củ & khoai lang mật luộc', '2 quả Trứng gà nguyên quả + 1 quả Lòng trắng trứng + 180g Khoai lang mật luộc', 445, 26, 54, 14, '07:00 – Cuộn trứng cùng cà chua bi và rau bina, không dùng sốt béo.'),
    ('p1_d4_m2', v_plan1_id, 4, 'lunch',        2, 'Thịt nạc thăn heo luộc, bún gạo lứt & rau sống', '180g Thịt nạc thăn heo luộc + 160g Bún gạo lứt chín + 150g Rau sống & xà lách', 595, 50, 62, 16, '12:00 – Chấm nước mắm tỏi ớt pha loãng ít đường, ăn nhiều xà lách.'),
    ('p1_d4_m3', v_plan1_id, 4, 'post_workout', 3, 'Sinh tố Whey chuối & sữa hạt không đường', '1 muỗng Whey Protein + 1 quả Chuối chín + 200ml Sữa hạnh nhân không đường', 295, 27, 35, 5, '17:30 – Xay đá mịn, uống mát ngay sau khi kết thúc buổi tập.'),
    ('p1_d4_m4', v_plan1_id, 4, 'dinner',       4, 'Cá thu áp chảo, cơm trắng ít & canh bí đao', '160g Cá thu phi lê áp chảo + 120g Cơm trắng + 1 bát Canh bí đao nấu gừng', 565, 52, 44, 20, '19:30 – Áp chảo không cần thêm dầu vì cá thu đã giàu Omega-3 tự nhiên.'),

    -- Thứ 6 (day_of_week = 5)
    ('p1_d5_m1', v_plan1_id, 5, 'breakfast',    1, 'Bánh kếp yến mạch chuối & sữa chua không đường', '55g Yến mạch cán dẹt + 1 quả Chuối chín + 2 quả Trứng gà + 1 hộp Sữa chua không đường', 460, 28, 58, 13, '07:00 – Xay nhuyễn hỗn hợp áp chảo chống dính, phủ sữa chua không đường.'),
    ('p1_d5_m2', v_plan1_id, 5, 'lunch',        2, 'Cơm gà xé phay kiểu Healthy & canh cải xanh', '180g Ức gà luộc xé phay + 160g Cơm trắng + 1 bát Canh cải xanh', 585, 54, 60, 14, '12:00 – Trộn gà với hành tây, rau răm, nước cốt chanh và 5ml dầu mè.'),
    ('p1_d5_m3', v_plan1_id, 5, 'post_workout', 3, 'Whey Protein & thanh long ruột đỏ', '1 muỗng Whey Protein + 220g Thanh long ruột đỏ', 275, 26, 36, 3, '17:30 – Bù điện giải và đạm nhanh sau buổi tập HIIT đổ nhiều mồ hôi.'),
    ('p1_d5_m4', v_plan1_id, 5, 'dinner',       4, 'Bò bít tết áp chảo, măng tây & khoai tây nướng', '160g Thịt bò nạc áp chảo + 180g Khoai tây nướng + 120g Măng tây áp chảo', 580, 47, 41, 25, '19:30 – Áp chảo bò với 10g bơ lạt tỏi, nướng khoai không dầu.'),

    -- Thứ 7 (day_of_week = 6 — ngày nghỉ chủ động, snack là bữa phụ sáng sortWeight=2)
    ('p1_d6_m1', v_plan1_id, 6, 'breakfast',    1, 'Bún bò nạc ít béo & rau giá trụng', '140g Thịt bò nạc thái mỏng + 140g Bún tươi + 100g Rau giá trụng', 485, 40, 54, 12, '07:30 – Không ăn giò heo/chả mỡ, hớt váng dầu nước dùng.'),
    ('p1_d6_m2', v_plan1_id, 6, 'snack',        2, 'Sữa chua Hy Lạp, hạnh nhân & việt quất', '150g Sữa chua Hy Lạp + 15g Hạnh nhân rang mộc + 80g Việt quất tươi', 280, 20, 24, 12, '10:00 – Bữa phụ sáng giúp giữ đường huyết ổn định trước bữa trưa.'),
    ('p1_d6_m3', v_plan1_id, 6, 'lunch',        3, 'Ức gà nướng mật ong tỏi, cơm gạo lứt & đậu bắp', '170g Ức gà nướng mật ong tỏi + 150g Cơm gạo lứt + 150g Đậu bắp luộc', 575, 50, 64, 13, '12:30 – Phết lớp mỏng mật ong (5g) để tạo màu, ăn kèm đậu bắp luộc.'),
    ('p1_d6_m4', v_plan1_id, 6, 'dinner',       4, 'Cá diêu hồng hấp gừng, miến & salad rong biển', '180g Cá diêu hồng hấp gừng + 120g Miến dong chín + 120g Salad rong biển & rau củ', 560, 45, 53, 18, '19:00 – Hấp gừng sả giữ vị ngọt tự nhiên, trộn salad với 10ml dầu mè.'),

    -- Chủ nhật (day_of_week = 7 — ngày phục hồi, snack là bữa phụ sáng sortWeight=2)
    ('p1_d7_m1', v_plan1_id, 7, 'breakfast',    1, 'Bánh mì trứng ốp la, ức gà hun khói & cà chua', '2 lát Bánh mì đen nguyên cám + 2 quả Trứng gà ốp la + 80g Ức gà xông khói', 495, 38, 46, 18, '07:30 – Bữa sáng cuối tuần đủ đạm, kết hợp 1 ly nước ấm chanh loãng.'),
    ('p1_d7_m2', v_plan1_id, 7, 'snack',        2, 'Táo xanh, bơ đậu phộng & sữa tách béo', '1 quả Táo xanh + 15g Bơ đậu phộng nguyên chất + 250ml Sữa tươi tách béo', 295, 16, 36, 10, '10:00 – Bữa phụ sáng gọn nhẹ, dùng bơ đậu phộng không đường.'),
    ('p1_d7_m3', v_plan1_id, 7, 'lunch',        3, 'Lẩu nấm hải sản thanh đạm & bún gạo lứt', '120g Tôm sú tươi + 100g Mực ống tươi + 150g Bún gạo lứt + 150g Nấm & rau lẩu', 575, 51, 63, 13, '12:30 – Nước lẩu hầm xương ống hớt mỡ và nấm, hạn chế nước chấm béo.'),
    ('p1_d7_m4', v_plan1_id, 7, 'dinner',       4, 'Salad ức gà nướng hạt điều & khoai lang', '160g Ức gà nướng + 150g Khoai lang luộc + 150g Rau xà lách & hạt điều', 535, 50, 50, 14, '19:00 – Bữa tối nhẹ bụng giúp ngủ sâu, chuẩn bị tốt cho tuần tập mới.'),

    -- === PLAN #2: 5 bữa hằng ngày (khớp đúng 2600 kcal / 180P / 300C / 75F) ===
    ('p2_m1', v_plan2_id, NULL, 'breakfast',    1, 'Yến mạch sữa tươi, trứng ốp la & chuối', '80g Yến mạch cán dẹt + 250ml Sữa tươi ít đường + 3 quả Trứng gà ốp la + 1 quả Chuối chín', 665, 36, 78, 23, '07:00 – Nạp đủ tinh bột chậm và đạm mở đầu ngày tăng cơ.'),
    ('p2_m2', v_plan2_id, NULL, 'lunch',        2, 'Cơm trắng, thịt bò xào bông cải & canh bí đỏ', '220g Cơm trắng + 180g Thịt thăn bò xào + 150g Bông cải xanh + 1 bát Canh bí đỏ', 705, 52, 80, 20, '12:00 – Xào bò với 10ml dầu oliu, ăn kèm canh nóng dễ tiêu hóa.'),
    ('p2_m3', v_plan2_id, NULL, 'pre_workout',  3, 'Khoai lang nướng & bánh mì bơ đậu phộng', '150g Khoai lang nướng + 1 lát Bánh mì nguyên cám + 15g Bơ đậu phộng nguyên chất', 335, 11, 52, 9, '15:30 – Ăn trước buổi tập 60 phút để tối ưu sức bền và mức tạ.'),
    ('p2_m4', v_plan2_id, NULL, 'post_workout', 4, 'Whey Protein, sữa chua Hy Lạp & chuối chín', '1.5 muỗng Whey Protein + 100g Sữa chua Hy Lạp + 1 quả Chuối chín', 325, 42, 34, 3, '17:45 – Bù đạm hấp thu nhanh trong 30 phút sau khi kết thúc buổi tập.'),
    ('p2_m5', v_plan2_id, NULL, 'dinner',       5, 'Cá hồi áp chảo, cơm gạo lứt & salad bơ', '160g Cá hồi áp chảo + 180g Cơm gạo lứt + 130g Salad rau xanh & quả bơ', 570, 39, 56, 20, '19:45 – Cung cấp Omega-3 và carb phức phục hồi cơ bắp ban đêm.'),

    -- === PLAN #3: 2 bữa mẫu bản nháp (1135 / 2100 kcal để test Builder) ===
    ('p3_m1', v_plan3_id, NULL, 'breakfast',    1, 'Bánh mì đen, trứng bác & sữa hạt không đường', '2 lát Bánh mì đen + 3 quả Trứng gà bác + 250ml Sữa đậu nành không đường', 515, 32, 48, 21, '07:30 – Bữa sáng cân bằng dễ chuẩn bị trong 10 phút.'),
    ('p3_m2', v_plan3_id, NULL, 'lunch',        2, 'Ức gà sốt tiêu đen, cơm gạo lứt & rau củ hấp', '160g Ức gà sốt tiêu đen + 180g Cơm gạo lứt + 150g Rau củ hấp thập cẩm', 620, 48, 68, 17, '12:00 – Dự kiến bổ sung thêm bữa phụ và bữa tối trước khi kích hoạt.');

  -- === 108 DÒNG THỰC PHẨM CHI TIẾT (85 + 17 + 6) ===
  INSERT INTO tmp_seed_meal_items VALUES
    -- Plan #1 — Thứ 2 (11 dòng)
    ('p1_d1_m1', 1, 'Yến mạch cán dẹt', 60, 'g'),
    ('p1_d1_m1', 2, 'Sữa tươi tách béo', 200, 'ml'),
    ('p1_d1_m1', 3, 'Trứng gà ốp la', 2, 'quả'),
    ('p1_d1_m2', 1, 'Ức gà phi lê áp chảo', 180, 'g'),
    ('p1_d1_m2', 2, 'Cơm gạo lứt', 150, 'g'),
    ('p1_d1_m2', 3, 'Bông cải xanh luộc', 150, 'g'),
    ('p1_d1_m3', 1, 'Whey Protein', 1, 'muỗng'),
    ('p1_d1_m3', 2, 'Chuối chín', 1, 'quả'),
    ('p1_d1_m4', 1, 'Cá hồi phi lê nướng', 160, 'g'),
    ('p1_d1_m4', 2, 'Khoai lang luộc', 150, 'g'),
    ('p1_d1_m4', 3, 'Salad rau xanh', 120, 'g'),

    -- Plan #1 — Thứ 3 (12 dòng)
    ('p1_d2_m1', 1, 'Bánh mì nguyên cám', 2, 'lát'),
    ('p1_d2_m1', 2, 'Trứng gà luộc', 2, 'quả'),
    ('p1_d2_m1', 3, 'Quả bơ chín', 50, 'g'),
    ('p1_d2_m2', 1, 'Thịt thăn bò nạc', 170, 'g'),
    ('p1_d2_m2', 2, 'Cơm trắng', 160, 'g'),
    ('p1_d2_m2', 3, 'Bông cải xanh', 150, 'g'),
    ('p1_d2_m3', 1, 'Sữa chua Hy Lạp không đường', 150, 'g'),
    ('p1_d2_m3', 2, 'Whey Protein', 20, 'g'),
    ('p1_d2_m3', 3, 'Táo xanh', 1, 'quả'),
    ('p1_d2_m4', 1, 'Tôm sú hấp sả', 200, 'g'),
    ('p1_d2_m4', 2, 'Miến dong chín', 120, 'g'),
    ('p1_d2_m4', 3, 'Dưa leo & rau trộn', 150, 'g'),

    -- Plan #1 — Thứ 4 (13 dòng)
    ('p1_d3_m1', 1, 'Ức gà xé bỏ da', 150, 'g'),
    ('p1_d3_m1', 2, 'Bánh phở tươi', 120, 'g'),
    ('p1_d3_m1', 3, 'Giá đỗ & rau thơm', 80, 'g'),
    ('p1_d3_m2', 1, 'Cá basa phi lê nướng nghệ', 180, 'g'),
    ('p1_d3_m2', 2, 'Cơm gạo lứt', 150, 'g'),
    ('p1_d3_m2', 3, 'Rau muống luộc', 150, 'g'),
    ('p1_d3_m3', 1, 'Whey Protein', 1, 'muỗng'),
    ('p1_d3_m3', 2, 'Bánh gạo lứt', 3, 'cái'),
    ('p1_d3_m3', 3, 'Mật ong nguyên chất', 10, 'g'),
    ('p1_d3_m4', 1, 'Ức gà phi lê', 150, 'g'),
    ('p1_d3_m4', 2, 'Đậu phụ trắng', 100, 'g'),
    ('p1_d3_m4', 3, 'Khoai lang nướng', 150, 'g'),
    ('p1_d3_m4', 4, 'Nấm hương tươi', 80, 'g'),

    -- Plan #1 — Thứ 5 (12 dòng)
    ('p1_d4_m1', 1, 'Trứng gà nguyên quả', 2, 'quả'),
    ('p1_d4_m1', 2, 'Lòng trắng trứng', 1, 'quả'),
    ('p1_d4_m1', 3, 'Khoai lang mật luộc', 180, 'g'),
    ('p1_d4_m2', 1, 'Thịt nạc thăn heo luộc', 180, 'g'),
    ('p1_d4_m2', 2, 'Bún gạo lứt chín', 160, 'g'),
    ('p1_d4_m2', 3, 'Rau sống & xà lách', 150, 'g'),
    ('p1_d4_m3', 1, 'Whey Protein', 1, 'muỗng'),
    ('p1_d4_m3', 2, 'Chuối chín', 1, 'quả'),
    ('p1_d4_m3', 3, 'Sữa hạnh nhân không đường', 200, 'ml'),
    ('p1_d4_m4', 1, 'Cá thu phi lê áp chảo', 160, 'g'),
    ('p1_d4_m4', 2, 'Cơm trắng', 120, 'g'),
    ('p1_d4_m4', 3, 'Canh bí đao nấu gừng', 1, 'bát'),

    -- Plan #1 — Thứ 6 (12 dòng)
    ('p1_d5_m1', 1, 'Yến mạch cán dẹt', 55, 'g'),
    ('p1_d5_m1', 2, 'Chuối chín', 1, 'quả'),
    ('p1_d5_m1', 3, 'Trứng gà', 2, 'quả'),
    ('p1_d5_m1', 4, 'Sữa chua không đường', 1, 'hộp'),
    ('p1_d5_m2', 1, 'Ức gà luộc xé phay', 180, 'g'),
    ('p1_d5_m2', 2, 'Cơm trắng', 160, 'g'),
    ('p1_d5_m2', 3, 'Canh cải xanh', 1, 'bát'),
    ('p1_d5_m3', 1, 'Whey Protein', 1, 'muỗng'),
    ('p1_d5_m3', 2, 'Thanh long ruột đỏ', 220, 'g'),
    ('p1_d5_m4', 1, 'Thịt bò nạc áp chảo', 160, 'g'),
    ('p1_d5_m4', 2, 'Khoai tây nướng', 180, 'g'),
    ('p1_d5_m4', 3, 'Măng tây áp chảo', 120, 'g'),

    -- Plan #1 — Thứ 7 (12 dòng)
    ('p1_d6_m1', 1, 'Thịt bò nạc thái mỏng', 140, 'g'),
    ('p1_d6_m1', 2, 'Bún tươi', 140, 'g'),
    ('p1_d6_m1', 3, 'Rau giá trụng', 100, 'g'),
    ('p1_d6_m2', 1, 'Sữa chua Hy Lạp', 150, 'g'),
    ('p1_d6_m2', 2, 'Hạnh nhân rang mộc', 15, 'g'),
    ('p1_d6_m2', 3, 'Việt quất tươi', 80, 'g'),
    ('p1_d6_m3', 1, 'Ức gà nướng mật ong tỏi', 170, 'g'),
    ('p1_d6_m3', 2, 'Cơm gạo lứt', 150, 'g'),
    ('p1_d6_m3', 3, 'Đậu bắp luộc', 150, 'g'),
    ('p1_d6_m4', 1, 'Cá diêu hồng hấp gừng', 180, 'g'),
    ('p1_d6_m4', 2, 'Miến dong chín', 120, 'g'),
    ('p1_d6_m4', 3, 'Salad rong biển & rau củ', 120, 'g'),

    -- Plan #1 — Chủ nhật (13 dòng)
    ('p1_d7_m1', 1, 'Bánh mì đen nguyên cám', 2, 'lát'),
    ('p1_d7_m1', 2, 'Trứng gà ốp la', 2, 'quả'),
    ('p1_d7_m1', 3, 'Ức gà xông khói', 80, 'g'),
    ('p1_d7_m2', 1, 'Táo xanh', 1, 'quả'),
    ('p1_d7_m2', 2, 'Bơ đậu phộng nguyên chất', 15, 'g'),
    ('p1_d7_m2', 3, 'Sữa tươi tách béo', 250, 'ml'),
    ('p1_d7_m3', 1, 'Tôm sú tươi', 120, 'g'),
    ('p1_d7_m3', 2, 'Mực ống tươi', 100, 'g'),
    ('p1_d7_m3', 3, 'Bún gạo lứt', 150, 'g'),
    ('p1_d7_m3', 4, 'Nấm & rau lẩu', 150, 'g'),
    ('p1_d7_m4', 1, 'Ức gà nướng', 160, 'g'),
    ('p1_d7_m4', 2, 'Khoai lang luộc', 150, 'g'),
    ('p1_d7_m4', 3, 'Rau xà lách & hạt điều', 150, 'g'),

    -- Plan #2 — 5 bữa hằng ngày (17 dòng)
    ('p2_m1', 1, 'Yến mạch cán dẹt', 80, 'g'),
    ('p2_m1', 2, 'Sữa tươi ít đường', 250, 'ml'),
    ('p2_m1', 3, 'Trứng gà ốp la', 3, 'quả'),
    ('p2_m1', 4, 'Chuối chín', 1, 'quả'),
    ('p2_m2', 1, 'Cơm trắng', 220, 'g'),
    ('p2_m2', 2, 'Thịt thăn bò xào', 180, 'g'),
    ('p2_m2', 3, 'Bông cải xanh', 150, 'g'),
    ('p2_m2', 4, 'Canh bí đỏ', 1, 'bát'),
    ('p2_m3', 1, 'Khoai lang nướng', 150, 'g'),
    ('p2_m3', 2, 'Bánh mì nguyên cám', 1, 'lát'),
    ('p2_m3', 3, 'Bơ đậu phộng nguyên chất', 15, 'g'),
    ('p2_m4', 1, 'Whey Protein', 1.5, 'muỗng'),
    ('p2_m4', 2, 'Sữa chua Hy Lạp', 100, 'g'),
    ('p2_m4', 3, 'Chuối chín', 1, 'quả'),
    ('p2_m5', 1, 'Cá hồi áp chảo', 160, 'g'),
    ('p2_m5', 2, 'Cơm gạo lứt', 180, 'g'),
    ('p2_m5', 3, 'Salad rau xanh & quả bơ', 130, 'g'),

    -- Plan #3 — 2 bữa bản nháp (6 dòng)
    ('p3_m1', 1, 'Bánh mì đen', 2, 'lát'),
    ('p3_m1', 2, 'Trứng gà bác', 3, 'quả'),
    ('p3_m1', 3, 'Sữa đậu nành không đường', 250, 'ml'),
    ('p3_m2', 1, 'Ức gà sốt tiêu đen', 160, 'g'),
    ('p3_m2', 2, 'Cơm gạo lứt', 180, 'g'),
    ('p3_m2', 3, 'Rau củ hấp thập cẩm', 150, 'g');

  -- --------------------------------------------------------------------------
  -- 6. CHÈN MEALS & MEAL ITEMS THEO TỪNG PLAN (Skip-if-exists)
  -- --------------------------------------------------------------------------
  FOR v_plan_rec IN
    SELECT DISTINCT plan_id FROM tmp_seed_meals ORDER BY plan_id
  LOOP
    SELECT EXISTS (
      SELECT 1 FROM public.nutrition_plan_meals
      WHERE plan_id = v_plan_rec.plan_id AND deleted_at IS NULL
    ) INTO v_has_meals;

    IF NOT v_has_meals THEN
      FOR v_meal_rec IN
        SELECT * FROM tmp_seed_meals
        WHERE plan_id = v_plan_rec.plan_id
        ORDER BY COALESCE(day_of_week, 0), order_index
      LOOP
        INSERT INTO public.nutrition_plan_meals (
          plan_id, day_of_week, meal_type, order_index,
          name, portion, calories, protein_g, carbs_g, fat_g, notes
        ) VALUES (
          v_meal_rec.plan_id, v_meal_rec.day_of_week, v_meal_rec.meal_type, v_meal_rec.order_index,
          v_meal_rec.name, v_meal_rec.portion, v_meal_rec.calories, v_meal_rec.protein_g,
          v_meal_rec.carbs_g, v_meal_rec.fat_g, v_meal_rec.notes
        )
        RETURNING meal_id INTO v_meal_id;

        INSERT INTO public.nutrition_plan_meal_items (
          meal_id, order_index, food_name, quantity, unit
        )
        SELECT v_meal_id, i.order_index, i.food_name, i.quantity, i.unit
        FROM tmp_seed_meal_items i
        WHERE i.meal_key = v_meal_rec.meal_key
        ORDER BY i.order_index;
      END LOOP;

      RAISE NOTICE '[SEED] Đã chèn đầy đủ bữa ăn và dòng thực phẩm cho plan_id=%.', v_plan_rec.plan_id;
    ELSE
      -- An toàn nâng cấp: nếu plan đã seed bữa ăn từ trước nhưng chưa có dòng thực phẩm, chỉ bổ sung items khớp đúng tên bữa
      FOR v_meal_rec IN
        SELECT m.meal_id AS existing_meal_id, s.meal_key
        FROM tmp_seed_meals s
        JOIN public.nutrition_plan_meals m
          ON m.plan_id = s.plan_id
         AND m.day_of_week IS NOT DISTINCT FROM s.day_of_week
         AND m.meal_type = s.meal_type
         AND m.name = s.name
         AND m.deleted_at IS NULL
        WHERE s.plan_id = v_plan_rec.plan_id
          AND NOT EXISTS (
            SELECT 1 FROM public.nutrition_plan_meal_items mi
            WHERE mi.meal_id = m.meal_id AND mi.deleted_at IS NULL
          )
      LOOP
        INSERT INTO public.nutrition_plan_meal_items (
          meal_id, order_index, food_name, quantity, unit
        )
        SELECT v_meal_rec.existing_meal_id, i.order_index, i.food_name, i.quantity, i.unit
        FROM tmp_seed_meal_items i
        WHERE i.meal_key = v_meal_rec.meal_key
        ORDER BY i.order_index;
      END LOOP;

      RAISE NOTICE '[SKIP] Plan plan_id=% đã có sẵn bữa ăn (giữ nguyên chỉnh sửa tay, chỉ bổ sung items còn trống nếu có).', v_plan_rec.plan_id;
    END IF;
  END LOOP;

  -- --------------------------------------------------------------------------
  -- 7. GÁN GIÁO ÁN CHO ntruong6532@gmail.com (Strict Skip-if-exists)
  -- --------------------------------------------------------------------------
  -- 7.1. Lịch sử 'replaced' cho Plan #2
  IF NOT EXISTS (
    SELECT 1 FROM public.member_nutrition_plans
    WHERE member_id = v_member_id AND plan_id = v_plan2_id
  ) THEN
    INSERT INTO public.member_nutrition_plans (
      member_id, plan_id, assigned_by_staff_id,
      start_date, status, ended_at, notes, created_at
    ) VALUES (
      v_member_id,
      v_plan2_id,
      v_trainer_staff_id,
      v_today_vn - 30,
      'replaced'::public.nutrition_assignment_status,
      NOW() - INTERVAL '1 hour',
      'Giai đoạn tăng cơ nền tháng trước — học viên đáp ứng tốt mức 2600 kcal, chuyển sang giai đoạn siết mỡ nhẹ.',
      NOW() - INTERVAL '30 days'
    );
    RAISE NOTICE '[SEED] Đã chèn lịch sử assignment "replaced" (Plan #2) cho member_id=%.', v_member_id;
  ELSE
    RAISE NOTICE '[SKIP] Member đã có bản ghi assignment với Plan #2 (giữ nguyên).';
  END IF;

  -- 7.2. Giáo án hiện tại 'active' cho Plan #1 (Strict Skip-if-exists: có bất kỳ bản ghi nào gắn Plan #1 thì bỏ qua hoàn toàn)
  IF EXISTS (
    SELECT 1 FROM public.member_nutrition_plans
    WHERE member_id = v_member_id AND plan_id = v_plan1_id
  ) THEN
    RAISE NOTICE '[SKIP] Member đã có lịch sử assignment gắn Plan #1 — bỏ qua để bảo toàn trạng thái đang test trên UI.';
  ELSE
    UPDATE public.member_nutrition_plans
    SET status = 'replaced'::public.nutrition_assignment_status,
        ended_at = COALESCE(ended_at, NOW())
    WHERE member_id = v_member_id
      AND status = 'active'::public.nutrition_assignment_status;
    GET DIAGNOSTICS v_replaced_count = ROW_COUNT;

    IF v_replaced_count > 0 THEN
      RAISE NOTICE '[INFO] Đã chuyển % assignment "active" cũ khác của member_id=% sang "replaced".',
        v_replaced_count, v_member_id;
    END IF;

    INSERT INTO public.member_nutrition_plans (
      member_id, plan_id, assigned_by_staff_id,
      start_date, status, ended_at, notes, created_at
    ) VALUES (
      v_member_id,
      v_plan1_id,
      v_trainer_staff_id,
      v_today_vn,
      'active'::public.nutrition_assignment_status,
      NULL,
      'Ưu tiên đủ 155g đạm/ngày và 2.5L nước. Ngày T2–T6 giữ bữa sau tập trong 30 phút; T7–CN chuyển sang bữa phụ sáng 10:00 để phục hồi.',
      NOW()
    );
    RAISE NOTICE '[SEED] Đã gán Plan #1 trạng thái "active" cho member_id=% (start_date=%).',
      v_member_id, v_today_vn;
  END IF;
END $$;

COMMIT;

-- ============================================================================
-- TRUY VẤN KIỂM CHỨNG NHANH SAU KHI CHẠY
-- ============================================================================

-- Query A: Tổng hợp 3 giáo án của trainer.minh@gym.local (số bữa, số dòng thực phẩm, macro/ngày)
WITH meal_stats AS (
  SELECT
    m.plan_id,
    COUNT(*)                                                                 AS total_meals,
    COUNT(DISTINCT m.day_of_week)                                            AS covered_days,
    ROUND(COALESCE(SUM(m.calories), 0)::numeric / GREATEST(COUNT(DISTINCT m.day_of_week), 1), 0)  AS avg_daily_kcal,
    ROUND(COALESCE(SUM(m.protein_g), 0)::numeric / GREATEST(COUNT(DISTINCT m.day_of_week), 1), 0) AS avg_daily_protein_g,
    ROUND(COALESCE(SUM(m.carbs_g), 0)::numeric / GREATEST(COUNT(DISTINCT m.day_of_week), 1), 0)   AS avg_daily_carbs_g,
    ROUND(COALESCE(SUM(m.fat_g), 0)::numeric / GREATEST(COUNT(DISTINCT m.day_of_week), 1), 0)     AS avg_daily_fat_g
  FROM public.nutrition_plan_meals m
  WHERE m.deleted_at IS NULL
  GROUP BY m.plan_id
),
item_stats AS (
  SELECT
    m.plan_id,
    COUNT(mi.item_id) AS total_items
  FROM public.nutrition_plan_meals m
  JOIN public.nutrition_plan_meal_items mi
    ON mi.meal_id = m.meal_id AND mi.deleted_at IS NULL
  WHERE m.deleted_at IS NULL
  GROUP BY m.plan_id
)
SELECT
  p.plan_id,
  p.name,
  p.goal_type,
  p.schedule_mode,
  p.status,
  p.target_calories,
  COALESCE(ms.total_meals, 0)         AS total_meals,
  COALESCE(ist.total_items, 0)        AS total_items,
  COALESCE(ms.covered_days, 0)        AS covered_days,
  COALESCE(ms.avg_daily_kcal, 0)      AS avg_daily_kcal,
  COALESCE(ms.avg_daily_protein_g, 0) AS avg_daily_protein_g,
  COALESCE(ms.avg_daily_carbs_g, 0)   AS avg_daily_carbs_g,
  COALESCE(ms.avg_daily_fat_g, 0)     AS avg_daily_fat_g
FROM public.nutrition_plans p
JOIN public.staff s ON s.staff_id = p.creator_staff_id AND s.deleted_at IS NULL
JOIN public.users u ON u.user_id = s.user_id AND u.deleted_at IS NULL
LEFT JOIN meal_stats ms ON ms.plan_id = p.plan_id
LEFT JOIN item_stats ist ON ist.plan_id = p.plan_id
WHERE COALESCE(u.email_normalized, LOWER(u.email)) = 'trainer.minh@gym.local'
  AND p.deleted_at IS NULL
ORDER BY p.updated_at DESC, p.plan_id DESC;

-- Query B: Danh sách assignment của hội viên ntruong6532@gmail.com
SELECT
  a.assignment_id,
  p.name AS plan_name,
  a.status,
  a.start_date,
  a.ended_at,
  a.created_at,
  a.assigned_by_staff_id
FROM public.member_nutrition_plans a
JOIN public.members m ON m.member_id = a.member_id AND m.deleted_at IS NULL
JOIN public.users u ON u.user_id = m.user_id AND u.deleted_at IS NULL
JOIN public.nutrition_plans p ON p.plan_id = a.plan_id
WHERE COALESCE(u.email_normalized, LOWER(u.email)) = 'ntruong6532@gmail.com'
ORDER BY a.created_at DESC, a.assignment_id DESC;

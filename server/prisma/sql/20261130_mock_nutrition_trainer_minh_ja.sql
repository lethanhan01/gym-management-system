-- ============================================================================
-- RoGym Mock Data (Tiếng Nhật / JA): Giáo án Dinh dưỡng (trainer.minh@gym.local -> ntruong6532@gmail.com)
-- Chế độ: Strict Skip-if-exists (Idempotent, an toàn khi chạy lại nhiều lần, chạy song song hoặc độc lập với bản VI).
-- Phạm vi ghi: CHỈ ghi vào 4 bảng:
--   1. public.nutrition_plans
--   2. public.nutrition_plan_meals
--   3. public.nutrition_plan_meal_items
--   4. public.member_nutrition_plans
-- Chuẩn đơn vị: 100% dùng 'g' và 'ml' để tương thích hoàn toàn dropdown Select và hiển thị sạch ở cả JA/VI.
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

  -- ID 3 giáo án mock tiếng Nhật
  v_plan1_id             BIGINT;
  v_plan2_id             BIGINT;
  v_plan3_id             BIGINT;

  v_plan1_name CONSTANT  VARCHAR(120) := '7日間 減量・筋肉維持メニュー';
  v_plan2_name CONSTANT  VARCHAR(120) := '毎日 クリーンバルク増量メニュー';
  v_plan3_name CONSTANT  VARCHAR(120) := '体型維持バランスメニュー（下書き）';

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

  RAISE NOTICE '[INFO][JA] Đã định danh PT trainer.minh@gym.local (user_id=%, staff_id=%) và Member ntruong6532@gmail.com (user_id=%, member_id=%). Ngày VN: %',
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
  -- 4. TẠO 3 GIÁO ÁN DINH DƯỠNG TIẾNG NHẬT (Skip-if-exists theo creator_staff_id + name)
  --    updated_at đặt -10m / -20m / -30m để nổi lên đầu danh sách trước bộ tiếng Việt (-1h/-2h/-3h)
  -- --------------------------------------------------------------------------
  -- Plan JP #1: weekly + active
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
      '緩やかなカロリー制限と高タンパク・高食物繊維の設計で、筋肉量を維持しながら健康的に体脂肪を落とす7日間プランです。月〜金はトレ後補給、土日は10:00の間食でリカバリーを重視します。',
      'fat_loss'::public.nutrition_goal_type,
      'weekly'::public.nutrition_schedule_mode,
      1900, 155, 195, 55, 2500,
      'active'::public.nutrition_plan_status,
      NOW() - INTERVAL '5 days',
      NOW() - INTERVAL '10 minutes'
    )
    RETURNING plan_id INTO v_plan1_id;
    RAISE NOTICE '[SEED][JA] Đã tạo Plan JP #1 (plan_id=%): %', v_plan1_id, v_plan1_name;
  ELSE
    RAISE NOTICE '[SKIP][JA] Plan JP #1 đã tồn tại (plan_id=%): %', v_plan1_id, v_plan1_name;
  END IF;

  -- Plan JP #2: daily + active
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
      '体脂肪の増加を抑えながら筋肥大を目指す毎日のクリーンバルク設計。トレーニング前後の補給を含む5食構成で、筋タンパク合成とグリコーゲン回復を最適化します。',
      'muscle_gain'::public.nutrition_goal_type,
      'daily'::public.nutrition_schedule_mode,
      2600, 180, 300, 75, 3000,
      'active'::public.nutrition_plan_status,
      NOW() - INTERVAL '21 days',
      NOW() - INTERVAL '20 minutes'
    )
    RETURNING plan_id INTO v_plan2_id;
    RAISE NOTICE '[SEED][JA] Đã tạo Plan JP #2 (plan_id=%): %', v_plan2_id, v_plan2_name;
  ELSE
    RAISE NOTICE '[SKIP][JA] Plan JP #2 đã tồn tại (plan_id=%): %', v_plan2_id, v_plan2_name;
  END IF;

  -- Plan JP #3: daily + draft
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
      '減量期終了後の体型維持を目的としたバランス食の下書きプランです。現在は朝食と昼食のみ登録済みのため、ビルダー画面で間食・夕食を追加して公開します。',
      'maintenance'::public.nutrition_goal_type,
      'daily'::public.nutrition_schedule_mode,
      2100, 145, 235, 65, 2200,
      'draft'::public.nutrition_plan_status,
      NOW() - INTERVAL '1 day',
      NOW() - INTERVAL '30 minutes'
    )
    RETURNING plan_id INTO v_plan3_id;
    RAISE NOTICE '[SEED][JA] Đã tạo Plan JP #3 (plan_id=%): %', v_plan3_id, v_plan3_name;
  ELSE
    RAISE NOTICE '[SKIP][JA] Plan JP #3 đã tồn tại (plan_id=%): %', v_plan3_id, v_plan3_name;
  END IF;

  -- --------------------------------------------------------------------------
  -- 5. BẢNG TẠM CHỨA 35 BỮA ĂN & 108 DÒNG THỰC PHẨM TIẾNG NHẬT (Tự hủy khi kết thúc TX)
  -- --------------------------------------------------------------------------
  CREATE TEMP TABLE tmp_seed_meals_ja (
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

  CREATE TEMP TABLE tmp_seed_meal_items_ja (
    meal_key    TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    food_name   VARCHAR(120) NOT NULL,
    quantity    DECIMAL(8, 2) NOT NULL,
    unit        VARCHAR(30) NOT NULL
  ) ON COMMIT DROP;

  -- === PLAN JP #1: 28 bữa (月..日, mỗi ngày khớp đúng 1900 kcal / 155P / 195C / 55F) ===
  INSERT INTO tmp_seed_meals_ja VALUES
    -- 月曜日 (day_of_week = 1 — 上半身トレーニング)
    ('jp1_d1_m1', v_plan1_id, 1, 'breakfast',    1, 'オートミール＆ゆで卵・無脂肪牛乳', 'オートミール60g + 無脂肪牛乳200ml + ゆで卵100g', 460, 28, 52, 15, '07:00 – オートミールを牛乳で温め、ゆで卵とチアシード少々を添えて摂取。'),
    ('jp1_d1_m2', v_plan1_id, 1, 'lunch',        2, '鶏むね肉グリル・玄米＆ブロッコリー', '鶏むね肉グリル（皮なし）180g + 玄米ごはん150g + 茹でブロッコリー150g', 580, 54, 58, 14, '12:00 – 鶏むね肉は塩胡椒・レモン汁で下味をつけ、油を控えてグリル調理。'),
    ('jp1_d1_m3', v_plan1_id, 1, 'post_workout', 3, 'ホエイプロテイン＆バナナ', 'ホエイプロテイン30g + バナナ100g', 265, 26, 34, 3, '17:30 – トレーニング終了後30分以内に水250mlで溶かして摂取。'),
    ('jp1_d1_m4', v_plan1_id, 1, 'dinner',       4, '焼き鮭・サツマイモ＆海藻サラダ', '焼き鮭フィレ160g + 蒸しサツマイモ150g + 海藻ミックスサラダ120g', 595, 47, 51, 23, '19:30 – ノンフライヤー180℃で12分焼き、ノンオイル青じそドレッシングを使用。'),

    -- 火曜日 (day_of_week = 2 — 脚・ヒップトレーニング)
    ('jp1_d2_m1', v_plan1_id, 2, 'breakfast',    1, '全粒粉トースト・半熟卵＆アボカド', '全粒粉食パン70g + 半熟ゆで卵100g + アボカド50g', 465, 25, 44, 21, '07:00 – ブラックコーヒーまたは温かい緑茶と一緒にゆっくり摂取。'),
    ('jp1_d2_m2', v_plan1_id, 2, 'lunch',        2, '牛赤身肉とブロッコリー炒め＆白米', '牛赤身もも肉170g + 白米ごはん160g + ブロッコリー150g', 600, 52, 64, 15, '12:00 – オリーブオイル5mlで強火で手早く炒め、肉の柔らかさをキープ。'),
    ('jp1_d2_m3', v_plan1_id, 2, 'post_workout', 3, 'ギリシャヨーグルト・プロテイン＆青りんご', '無糖ギリシャヨーグルト150g + ホエイプロテイン20g + 青りんご150g', 295, 30, 37, 3, '17:30 – 脚トレ後の筋修復に向けて消化の良いタンパク質と糖質を補給。'),
    ('jp1_d2_m4', v_plan1_id, 2, 'dinner',       4, '茹でえび・春雨サラダ＆きゅうり和え', '茹でむきえび200g + 茹で春雨120g + きゅうりとわかめ和え150g', 540, 48, 50, 16, '19:30 – ごま油10mlと減塩ポン酢でさっぱり味付け。'),

    -- 水曜日 (day_of_week = 3 — 背中・プル系トレーニング)
    ('jp1_d3_m1', v_plan1_id, 3, 'breakfast',    1, '鶏ささみ入り和風そば＆ねぎ', '茹で鶏ささみ150g + 茹で十割そば150g + 刻みねぎ・もやし80g', 455, 42, 48, 10, '07:00 – 低GIの十割そばにささみを合わせ、つゆは飲み干さず減塩を意識。'),
    ('jp1_d3_m2', v_plan1_id, 3, 'lunch',        2, 'タラの塩麹焼き・玄米＆ほうれん草おひたし', 'タラフィレ塩麹焼き180g + 玄米ごはん150g + ほうれん草のおひたし150g', 585, 42, 60, 19, '12:00 – クッキングシート焼きで余分な油をカット、ごま少々を添える。'),
    ('jp1_d3_m3', v_plan1_id, 3, 'post_workout', 3, 'ホエイプロテイン＆玄米せんべい・はちみつ', 'ホエイプロテイン30g + 玄米せんべい35g + 純粋はちみつ10g', 280, 26, 38, 3, '17:30 – 背中トレ後のグリコーゲン回復に素早く糖質とタンパク質を補給。'),
    ('jp1_d3_m4', v_plan1_id, 3, 'dinner',       4, '鶏むね肉としいたけ炒め・木綿豆腐＆サツマイモ', '鶏むね肉（皮なし）150g + 木綿豆腐100g + 焼きサツマイモ150g + 生しいたけ80g', 580, 45, 49, 23, '19:30 – オリーブオイル10mlでソテー、就寝2時間前までに食べ終える。'),

    -- 木曜日 (day_of_week = 4 — 胸・肩・プッシュ系トレーニング)
    ('jp1_d4_m1', v_plan1_id, 4, 'breakfast',    1, 'ほうれん草オムレツ＆焼きサツマイモ', '全卵100g + 卵白35g + 焼きサツマイモ180g', 445, 26, 54, 14, '07:00 – ほうれん草とミニトマトを混ぜて焼く、マヨネーズは不使用。'),
    ('jp1_d4_m2', v_plan1_id, 4, 'lunch',        2, '豚ヒレ冷しゃぶ・玄米うどん＆生野菜サラダ', '茹で豚ヒレ肉180g + 茹で玄米うどん160g + レタス・生野菜サラダ150g', 595, 50, 62, 16, '12:00 – ポン酢と大根おろしでさっぱり食べ、野菜から先に摂取。'),
    ('jp1_d4_m3', v_plan1_id, 4, 'post_workout', 3, 'プロテインバナナ・アーモンドミルクシェイク', 'ホエイプロテイン30g + バナナ100g + 無糖アーモンドミルク200ml', 295, 27, 35, 5, '17:30 – 氷と一緒にミキサーで滑らかに仕上げ、トレ直後に摂取。'),
    ('jp1_d4_m4', v_plan1_id, 4, 'dinner',       4, 'サバの塩焼き・白米＆冬瓜と生姜の味噌汁', 'サバの塩焼き160g + 白米ごはん120g + 冬瓜と生姜の味噌汁200ml', 565, 52, 44, 20, '19:30 – サバの良質なオメガ3脂質を活かし、調理油は追加しない。'),

    -- 金曜日 (day_of_week = 5 — 全身・HIITトレーニング)
    ('jp1_d5_m1', v_plan1_id, 5, 'breakfast',    1, 'オートミールバナナパンケーキ＆無糖ヨーグルト', 'オートミール55g + バナナ100g + 全卵100g + 無糖プレーンヨーグルト100g', 460, 28, 58, 13, '07:00 – 材料を混ぜてフッ素加工フライパンで焼き、ヨーグルトを添える。'),
    ('jp1_d5_m2', v_plan1_id, 5, 'lunch',        2, '蒸し鶏のサラダチキン丼＆小松菜の味噌汁', '蒸し鶏むね肉180g + 白米ごはん160g + 小松菜の味噌汁200ml', 585, 54, 60, 14, '12:00 – 玉ねぎ・大葉・レモン汁とごま油5mlで香りよく仕上げる。'),
    ('jp1_d5_m3', v_plan1_id, 5, 'post_workout', 3, 'ホエイプロテイン＆キウイフルーツ', 'ホエイプロテイン30g + グリーンキウイ200g', 275, 26, 36, 3, '17:30 – HIIT後の発汗で失われたビタミンC・カリウムとタンパク質を補給。'),
    ('jp1_d5_m4', v_plan1_id, 5, 'dinner',       4, '牛ヒレステーキ・焼きじゃがいも＆アスパラソテー', '牛赤身ヒレステーキ160g + 焼きじゃがいも180g + アスパラガスソテー120g', 580, 47, 41, 25, '19:30 – ガーリックと無塩バター10gで香ばしく焼き、じゃがいもはノンオイル調理。'),

    -- 土曜日 (day_of_week = 6 — アクティブリカバリー, snack là bữa phụ sáng sortWeight=2)
    ('jp1_d6_m1', v_plan1_id, 6, 'breakfast',    1, '牛赤身肉うどん＆茹でもやし', '牛赤身薄切り肉140g + 茹でうどん150g + 茹でもやし・青ねぎ100g', 485, 40, 54, 12, '07:30 – 脂身の少ないもも肉を使用し、だし汁の塩分を控えめにする。'),
    ('jp1_d6_m2', v_plan1_id, 6, 'snack',        2, 'ギリシャヨーグルト・素焼きアーモンド＆ブルーベリー', 'ギリシャヨーグルト150g + 素焼きアーモンド15g + 生ブルーベリー80g', 280, 20, 24, 12, '10:00 – 昼食前の血糖値を安定させる休日のヘルシー間食。'),
    ('jp1_d6_m3', v_plan1_id, 6, 'lunch',        3, 'ハニーガーリック鶏むね肉・玄米＆オクラ', '鶏むね肉グリル170g + 玄米ごはん150g + 茹でオクラ150g', 575, 50, 64, 13, '12:30 – はちみつ5gとにんにくを薄く塗って焼き、食物繊維豊富なオクラを添える。'),
    ('jp1_d6_m4', v_plan1_id, 6, 'dinner',       4, '真鯛の酒蒸し・春雨＆海藻サラダ', '真鯛フィレ酒蒸し180g + 茹で春雨120g + 海藻と大根のサラダ120g', 560, 45, 53, 18, '19:00 – 生姜と料理酒でふっくら蒸し、サラダにはごま油10mlを使用。'),

    -- 日曜日 (day_of_week = 7 — 完全休養・リカバリー, snack là bữa phụ sáng sortWeight=2)
    ('jp1_d7_m1', v_plan1_id, 7, 'breakfast',    1, 'ライ麦トースト・目玉焼き＆スモークチキン', '全粒粉ライ麦パン70g + 目玉焼き100g + スモーク鶏むね肉80g', 495, 38, 46, 18, '07:30 – 休日の高タンパク朝食。白湯とレモン水をコップ1杯合わせて水分補給。'),
    ('jp1_d7_m2', v_plan1_id, 7, 'snack',        2, '青りんご・無糖ピーナッツバター＆無脂肪牛乳', '青りんご150g + 無糖ピーナッツバター15g + 無脂肪牛乳250ml', 295, 16, 36, 10, '10:00 – 砂糖不使用のピーナッツバターで良質な脂質を手軽に摂取。'),
    ('jp1_d7_m3', v_plan1_id, 7, 'lunch',        3, '海鮮ときのこのヘルシー鍋＆玄米麺', 'むきえび120g + やりいか100g + 茹で玄米麺150g + きのこ・白菜盛り150g', 575, 51, 63, 13, '12:30 – 昆布だしベースのあっさり鍋、ごまだれではなくポン酢でいただく。'),
    ('jp1_d7_m4', v_plan1_id, 7, 'dinner',       4, 'グリルチキンとカシューナッツサラダ＆サツマイモ', '鶏むね肉グリル160g + 蒸しサツマイモ150g + グリーンサラダ＆カシューナッツ150g', 535, 50, 50, 14, '19:00 – 消化に優しい夕食で睡眠の質を高め、翌週のトレーニングに備える。'),

    -- === PLAN JP #2: 5 bữa hằng ngày (khớp đúng 2600 kcal / 180P / 300C / 75F) ===
    ('jp2_m1', v_plan2_id, NULL, 'breakfast',    1, 'オートミール・低脂肪牛乳・目玉焼き＆バナナ', 'オートミール80g + 低脂肪牛乳250ml + 目玉焼き150g + バナナ100g', 665, 36, 78, 23, '07:00 – 増量期の1日をスタートする複合炭水化物と高タンパク朝食。'),
    ('jp2_m2', v_plan2_id, NULL, 'lunch',        2, '白米・牛赤身ブロッコリー炒め＆かぼちゃ味噌汁', '白米ごはん220g + 牛赤身肉ソテー180g + ブロッコリー150g + かぼちゃの味噌汁200ml', 705, 52, 80, 20, '12:00 – オリーブオイル10mlで調理、温かい味噌汁で消化吸収をサポート。'),
    ('jp2_m3', v_plan2_id, NULL, 'pre_workout',  3, '焼きサツマイモ＆ピーナッツバタートースト', '焼きサツマイモ150g + 全粒粉食パン35g + 無糖ピーナッツバター15g', 335, 11, 52, 9, '15:30 – トレーニング60分前に摂取し、挙上重量と持久力を最大化。'),
    ('jp2_m4', v_plan2_id, NULL, 'post_workout', 4, 'ホエイプロテイン・ギリシャヨーグルト＆バナナ', 'ホエイプロテイン45g + ギリシャヨーグルト100g + バナナ100g', 325, 42, 34, 3, '17:45 – トレーニング終了後30分以内に吸収の速いタンパク質と糖質を補給。'),
    ('jp2_m5', v_plan2_id, NULL, 'dinner',       5, 'サーモンソテー・玄米＆アボカドサラダ', 'サーモンソテー160g + 玄米ごはん180g + アボカドグリーンサラダ130g', 570, 39, 56, 20, '19:45 – オメガ3脂肪酸と玄米で就寝中の筋合成とリカバリーを促進。'),

    -- === PLAN JP #3: 2 bữa mẫu bản nháp (1135 / 2100 kcal để test Builder) ===
    ('jp3_m1', v_plan3_id, NULL, 'breakfast',    1, 'ライ麦パン・スクランブルエッグ＆無調整豆乳', 'ライ麦パン70g + スクランブルエッグ150g + 無調整豆乳250ml', 515, 32, 48, 21, '07:30 – 10分で準備できるバランスの良い定番朝食。'),
    ('jp3_m2', v_plan3_id, NULL, 'lunch',        2, '黒胡椒チキン・玄米＆温野菜ミックス', '鶏むね肉の黒胡椒焼き160g + 玄米ごはん180g + 蒸し温野菜ミックス150g', 620, 48, 68, 17, '12:00 – ビルダー画面で間食と夕食を追加してから公開予定。');

  -- === 108 DÒNG THỰC PHẨM CHI TIẾT TIẾNG NHẬT (85 + 17 + 6 — 100% đơn vị g / ml) ===
  INSERT INTO tmp_seed_meal_items_ja VALUES
    -- Plan JP #1 — 月曜日 (11 dòng)
    ('jp1_d1_m1', 1, 'オートミール', 60, 'g'),
    ('jp1_d1_m1', 2, '無脂肪牛乳', 200, 'ml'),
    ('jp1_d1_m1', 3, 'ゆで卵', 100, 'g'),
    ('jp1_d1_m2', 1, '鶏むね肉グリル（皮なし）', 180, 'g'),
    ('jp1_d1_m2', 2, '玄米ごはん', 150, 'g'),
    ('jp1_d1_m2', 3, '茹でブロッコリー', 150, 'g'),
    ('jp1_d1_m3', 1, 'ホエイプロテイン', 30, 'g'),
    ('jp1_d1_m3', 2, 'バナナ', 100, 'g'),
    ('jp1_d1_m4', 1, '焼き鮭フィレ', 160, 'g'),
    ('jp1_d1_m4', 2, '蒸しサツマイモ', 150, 'g'),
    ('jp1_d1_m4', 3, '海藻ミックスサラダ', 120, 'g'),

    -- Plan JP #1 — 火曜日 (12 dòng)
    ('jp1_d2_m1', 1, '全粒粉食パン', 70, 'g'),
    ('jp1_d2_m1', 2, '半熟ゆで卵', 100, 'g'),
    ('jp1_d2_m1', 3, 'アボカド', 50, 'g'),
    ('jp1_d2_m2', 1, '牛赤身もも肉', 170, 'g'),
    ('jp1_d2_m2', 2, '白米ごはん', 160, 'g'),
    ('jp1_d2_m2', 3, 'ブロッコリー', 150, 'g'),
    ('jp1_d2_m3', 1, '無糖ギリシャヨーグルト', 150, 'g'),
    ('jp1_d2_m3', 2, 'ホエイプロテイン', 20, 'g'),
    ('jp1_d2_m3', 3, '青りんご', 150, 'g'),
    ('jp1_d2_m4', 1, '茹でむきえび', 200, 'g'),
    ('jp1_d2_m4', 2, '茹で春雨', 120, 'g'),
    ('jp1_d2_m4', 3, 'きゅうりとわかめ和え', 150, 'g'),

    -- Plan JP #1 — 水曜日 (13 dòng)
    ('jp1_d3_m1', 1, '茹で鶏ささみ', 150, 'g'),
    ('jp1_d3_m1', 2, '茹で十割そば', 150, 'g'),
    ('jp1_d3_m1', 3, '刻みねぎ・もやし', 80, 'g'),
    ('jp1_d3_m2', 1, 'タラフィレ塩麹焼き', 180, 'g'),
    ('jp1_d3_m2', 2, '玄米ごはん', 150, 'g'),
    ('jp1_d3_m2', 3, 'ほうれん草のおひたし', 150, 'g'),
    ('jp1_d3_m3', 1, 'ホエイプロテイン', 30, 'g'),
    ('jp1_d3_m3', 2, '玄米せんべい', 35, 'g'),
    ('jp1_d3_m3', 3, '純粋はちみつ', 10, 'g'),
    ('jp1_d3_m4', 1, '鶏むね肉（皮なし）', 150, 'g'),
    ('jp1_d3_m4', 2, '木綿豆腐', 100, 'g'),
    ('jp1_d3_m4', 3, '焼きサツマイモ', 150, 'g'),
    ('jp1_d3_m4', 4, '生しいたけ', 80, 'g'),

    -- Plan JP #1 — 木曜日 (12 dòng)
    ('jp1_d4_m1', 1, '全卵', 100, 'g'),
    ('jp1_d4_m1', 2, '卵白', 35, 'g'),
    ('jp1_d4_m1', 3, '焼きサツマイモ', 180, 'g'),
    ('jp1_d4_m2', 1, '茹で豚ヒレ肉', 180, 'g'),
    ('jp1_d4_m2', 2, '茹で玄米うどん', 160, 'g'),
    ('jp1_d4_m2', 3, 'レタス・生野菜サラダ', 150, 'g'),
    ('jp1_d4_m3', 1, 'ホエイプロテイン', 30, 'g'),
    ('jp1_d4_m3', 2, 'バナナ', 100, 'g'),
    ('jp1_d4_m3', 3, '無糖アーモンドミルク', 200, 'ml'),
    ('jp1_d4_m4', 1, 'サバの塩焼き', 160, 'g'),
    ('jp1_d4_m4', 2, '白米ごはん', 120, 'g'),
    ('jp1_d4_m4', 3, '冬瓜と生姜の味噌汁', 200, 'ml'),

    -- Plan JP #1 — 金曜日 (12 dòng)
    ('jp1_d5_m1', 1, 'オートミール', 55, 'g'),
    ('jp1_d5_m1', 2, 'バナナ', 100, 'g'),
    ('jp1_d5_m1', 3, '全卵', 100, 'g'),
    ('jp1_d5_m1', 4, '無糖プレーンヨーグルト', 100, 'g'),
    ('jp1_d5_m2', 1, '蒸し鶏むね肉', 180, 'g'),
    ('jp1_d5_m2', 2, '白米ごはん', 160, 'g'),
    ('jp1_d5_m2', 3, '小松菜の味噌汁', 200, 'ml'),
    ('jp1_d5_m3', 1, 'ホエイプロテイン', 30, 'g'),
    ('jp1_d5_m3', 2, 'グリーンキウイ', 200, 'g'),
    ('jp1_d5_m4', 1, '牛赤身ヒレステーキ', 160, 'g'),
    ('jp1_d5_m4', 2, '焼きじゃがいも', 180, 'g'),
    ('jp1_d5_m4', 3, 'アスパラガスソテー', 120, 'g'),

    -- Plan JP #1 — 土曜日 (12 dòng)
    ('jp1_d6_m1', 1, '牛赤身薄切り肉', 140, 'g'),
    ('jp1_d6_m1', 2, '茹でうどん', 150, 'g'),
    ('jp1_d6_m1', 3, '茹でもやし・青ねぎ', 100, 'g'),
    ('jp1_d6_m2', 1, 'ギリシャヨーグルト', 150, 'g'),
    ('jp1_d6_m2', 2, '素焼きアーモンド', 15, 'g'),
    ('jp1_d6_m2', 3, '生ブルーベリー', 80, 'g'),
    ('jp1_d6_m3', 1, '鶏むね肉グリル', 170, 'g'),
    ('jp1_d6_m3', 2, '玄米ごはん', 150, 'g'),
    ('jp1_d6_m3', 3, '茹でオクラ', 150, 'g'),
    ('jp1_d6_m4', 1, '真鯛フィレ酒蒸し', 180, 'g'),
    ('jp1_d6_m4', 2, '茹で春雨', 120, 'g'),
    ('jp1_d6_m4', 3, '海藻と大根のサラダ', 120, 'g'),

    -- Plan JP #1 — 日曜日 (13 dòng)
    ('jp1_d7_m1', 1, '全粒粉ライ麦パン', 70, 'g'),
    ('jp1_d7_m1', 2, '目玉焼き', 100, 'g'),
    ('jp1_d7_m1', 3, 'スモーク鶏むね肉', 80, 'g'),
    ('jp1_d7_m2', 1, '青りんご', 150, 'g'),
    ('jp1_d7_m2', 2, '無糖ピーナッツバター', 15, 'g'),
    ('jp1_d7_m2', 3, '無脂肪牛乳', 250, 'ml'),
    ('jp1_d7_m3', 1, 'むきえび', 120, 'g'),
    ('jp1_d7_m3', 2, 'やりいか', 100, 'g'),
    ('jp1_d7_m3', 3, '茹で玄米麺', 150, 'g'),
    ('jp1_d7_m3', 4, 'きのこ・白菜盛り', 150, 'g'),
    ('jp1_d7_m4', 1, '鶏むね肉グリル', 160, 'g'),
    ('jp1_d7_m4', 2, '蒸しサツマイモ', 150, 'g'),
    ('jp1_d7_m4', 3, 'グリーンサラダ＆カシューナッツ', 150, 'g'),

    -- Plan JP #2 — 5 bữa hằng ngày (17 dòng)
    ('jp2_m1', 1, 'オートミール', 80, 'g'),
    ('jp2_m1', 2, '低脂肪牛乳', 250, 'ml'),
    ('jp2_m1', 3, '目玉焼き', 150, 'g'),
    ('jp2_m1', 4, 'バナナ', 100, 'g'),
    ('jp2_m2', 1, '白米ごはん', 220, 'g'),
    ('jp2_m2', 2, '牛赤身肉ソテー', 180, 'g'),
    ('jp2_m2', 3, 'ブロッコリー', 150, 'g'),
    ('jp2_m2', 4, 'かぼちゃの味噌汁', 200, 'ml'),
    ('jp2_m3', 1, '焼きサツマイモ', 150, 'g'),
    ('jp2_m3', 2, '全粒粉食パン', 35, 'g'),
    ('jp2_m3', 3, '無糖ピーナッツバター', 15, 'g'),
    ('jp2_m4', 1, 'ホエイプロテイン', 45, 'g'),
    ('jp2_m4', 2, 'ギリシャヨーグルト', 100, 'g'),
    ('jp2_m4', 3, 'バナナ', 100, 'g'),
    ('jp2_m5', 1, 'サーモンソテー', 160, 'g'),
    ('jp2_m5', 2, '玄米ごはん', 180, 'g'),
    ('jp2_m5', 3, 'アボカドグリーンサラダ', 130, 'g'),

    -- Plan JP #3 — 2 bữa bản nháp (6 dòng)
    ('jp3_m1', 1, 'ライ麦パン', 70, 'g'),
    ('jp3_m1', 2, 'スクランブルエッグ', 150, 'g'),
    ('jp3_m1', 3, '無調整豆乳', 250, 'ml'),
    ('jp3_m2', 1, '鶏むね肉の黒胡椒焼き', 160, 'g'),
    ('jp3_m2', 2, '玄米ごはん', 180, 'g'),
    ('jp3_m2', 3, '蒸し温野菜ミックス', 150, 'g');

  -- --------------------------------------------------------------------------
  -- 6. CHÈN MEALS & MEAL ITEMS THEO TỪNG PLAN (Skip-if-exists)
  -- --------------------------------------------------------------------------
  FOR v_plan_rec IN
    SELECT DISTINCT plan_id FROM tmp_seed_meals_ja ORDER BY plan_id
  LOOP
    SELECT EXISTS (
      SELECT 1 FROM public.nutrition_plan_meals
      WHERE plan_id = v_plan_rec.plan_id AND deleted_at IS NULL
    ) INTO v_has_meals;

    IF NOT v_has_meals THEN
      FOR v_meal_rec IN
        SELECT * FROM tmp_seed_meals_ja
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
        FROM tmp_seed_meal_items_ja i
        WHERE i.meal_key = v_meal_rec.meal_key
        ORDER BY i.order_index;
      END LOOP;

      RAISE NOTICE '[SEED][JA] Đã chèn đầy đủ bữa ăn và dòng thực phẩm cho plan_id=%.', v_plan_rec.plan_id;
    ELSE
      -- An toàn nâng cấp: nếu plan đã có bữa ăn nhưng chưa có dòng thực phẩm, chỉ bổ sung items khớp đúng tên bữa
      FOR v_meal_rec IN
        SELECT m.meal_id AS existing_meal_id, s.meal_key
        FROM tmp_seed_meals_ja s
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
        FROM tmp_seed_meal_items_ja i
        WHERE i.meal_key = v_meal_rec.meal_key
        ORDER BY i.order_index;
      END LOOP;

      RAISE NOTICE '[SKIP][JA] Plan plan_id=% đã có sẵn bữa ăn (giữ nguyên chỉnh sửa tay, chỉ bổ sung items còn trống nếu có).', v_plan_rec.plan_id;
    END IF;
  END LOOP;

  -- --------------------------------------------------------------------------
  -- 7. GÁN GIÁO ÁN TIẾNG NHẬT CHO ntruong6532@gmail.com (Strict Skip-if-exists)
  -- --------------------------------------------------------------------------
  -- 7.1. Lịch sử 'replaced' cho Plan JP #2 (14 ngày trước — giúp file JA độc lập 100%)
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
      v_today_vn - 14,
      'replaced'::public.nutrition_assignment_status,
      NOW() - INTERVAL '30 minutes',
      '前フェーズのクリーンバルク期（2600kcal）を順調に達成したため、緩やかな減量フェーズへ移行しました。',
      NOW() - INTERVAL '14 days'
    );
    RAISE NOTICE '[SEED][JA] Đã chèn lịch sử assignment "replaced" (Plan JP #2) cho member_id=%.', v_member_id;
  ELSE
    RAISE NOTICE '[SKIP][JA] Member đã có bản ghi assignment với Plan JP #2 (giữ nguyên).';
  END IF;

  -- 7.2. Giáo án hiện tại 'active' cho Plan JP #1 (Strict Skip-if-exists: có bất kỳ bản ghi nào gắn Plan JP #1 thì bỏ qua hoàn toàn)
  IF EXISTS (
    SELECT 1 FROM public.member_nutrition_plans
    WHERE member_id = v_member_id AND plan_id = v_plan1_id
  ) THEN
    RAISE NOTICE '[SKIP][JA] Member đã có lịch sử assignment gắn Plan JP #1 — bỏ qua để bảo toàn trạng thái đang test trên UI.';
  ELSE
    UPDATE public.member_nutrition_plans
    SET status = 'replaced'::public.nutrition_assignment_status,
        ended_at = COALESCE(ended_at, NOW())
    WHERE member_id = v_member_id
      AND status = 'active'::public.nutrition_assignment_status;
    GET DIAGNOSTICS v_replaced_count = ROW_COUNT;

    IF v_replaced_count > 0 THEN
      RAISE NOTICE '[INFO][JA] Đã chuyển % assignment "active" cũ khác của member_id=% sang "replaced".',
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
      '1日あたりタンパク質155g・水分2.5Lを目安に摂取してください。月〜金はトレーニング後30分以内の補給を重視し、土日は10:00の間食で体調を整えます。',
      NOW()
    );
    RAISE NOTICE '[SEED][JA] Đã gán Plan JP #1 trạng thái "active" cho member_id=% (start_date=%).',
      v_member_id, v_today_vn;
  END IF;
END $$;

COMMIT;

-- ============================================================================
-- TRUY VẤN KIỂM CHỨNG NHANH SAU KHI CHẠY
-- ============================================================================

-- Query A: Tổng hợp toàn bộ giáo án của trainer.minh@gym.local (số bữa, số dòng thực phẩm, macro/ngày)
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

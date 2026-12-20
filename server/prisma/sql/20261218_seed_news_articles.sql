-- ============================================================================
-- RoGym Migration: News Articles (Tin tuc & Thong bao CLB)
-- Idempotent: co the chay lai an toan tren PostgreSQL VPS / Supabase SQL Editor.
-- ============================================================================

BEGIN;

DO $$
BEGIN
  CREATE TYPE "public"."news_category" AS ENUM (
    'promotion',
    'gym_announcement',
    'fitness_news',
    'training_nutrition',
    'event'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "public"."news_status" AS ENUM (
    'draft',
    'published',
    'archived'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "public"."news_articles" (
  "news_id" BIGSERIAL NOT NULL,
  "slug" VARCHAR(180) NOT NULL,
  "title" VARCHAR(180) NOT NULL,
  "summary" VARCHAR(400) NOT NULL,
  "content" TEXT NOT NULL,
  "category" "public"."news_category" NOT NULL,
  "status" "public"."news_status" NOT NULL DEFAULT 'draft',
  "is_pinned" BOOLEAN NOT NULL DEFAULT false,
  "cover_image_url" VARCHAR(1000),
  "cover_file_id" BIGINT,
  "published_at" TIMESTAMP(6),
  "line_notified_at" TIMESTAMP(6),
  "created_by_user_id" BIGINT,
  "updated_by_user_id" BIGINT,
  "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMP(6),

  CONSTRAINT "news_articles_pkey" PRIMARY KEY ("news_id"),
  CONSTRAINT "news_articles_slug_key" UNIQUE ("slug"),
  CONSTRAINT "news_articles_cover_file_id_fkey"
    FOREIGN KEY ("cover_file_id") REFERENCES "public"."files"("file_id")
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "news_articles_created_by_user_id_fkey"
    FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("user_id")
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "news_articles_updated_by_user_id_fkey"
    FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("user_id")
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "news_articles_deleted_at_status_is_pinned_published_at_idx"
  ON "public"."news_articles"("deleted_at", "status", "is_pinned" DESC, "published_at" DESC);

CREATE INDEX IF NOT EXISTS "news_articles_deleted_at_status_category_published_at_idx"
  ON "public"."news_articles"("deleted_at", "status", "category", "published_at" DESC);

CREATE INDEX IF NOT EXISTS "news_articles_created_by_user_id_idx"
  ON "public"."news_articles"("created_by_user_id");

CREATE INDEX IF NOT EXISTS "news_articles_cover_file_id_idx"
  ON "public"."news_articles"("cover_file_id");

ALTER TABLE "public"."news_articles" ENABLE ROW LEVEL SECURITY;

-- Cap quyen va chinh sach RLS cho role backend "rogym" (tren PostgreSQL VPS)
-- Van giu chan truy cap truc tiep tu PostgREST anon/authenticated tren Supabase.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'rogym') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "public"."news_articles" TO "rogym";
    GRANT USAGE, SELECT ON SEQUENCE "public"."news_articles_news_id_seq" TO "rogym";
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = 'news_articles'
        AND policyname = 'news_articles_rogym_backend_all'
    ) THEN
      CREATE POLICY "news_articles_rogym_backend_all"
        ON "public"."news_articles"
        FOR ALL
        TO "rogym"
        USING (true)
        WITH CHECK (true);
    END IF;
  END IF;
END $$;


-- Upsert 15 bai tin tuc mau tieng Viet (idempotent theo slug, danh dau line_notified_at san de tranh spam LINE)
INSERT INTO "public"."news_articles" (
  "slug",
  "title",
  "summary",
  "content",
  "category",
  "status",
  "is_pinned",
  "cover_image_url",
  "published_at",
  "line_notified_at",
  "created_at",
  "updated_at"
)
VALUES
  ('toan-canh-mr-olympia-2026-nhung-man-but-pha-lich-su', 'Toàn cảnh Mr. Olympia 2026: Những màn bứt phá lịch sử ở hạng mục Open & Classic Physique', 'Điểm lại những màn trình diễn đỉnh cao tại Mr. Olympia 2026, nơi yếu tố cân đối hình thể, độ khô sắc nét và nghệ thuật trình diễn tiếp tục định hình chuẩn mực thể hình hiện đại.', '## Cuộc đua khốc liệt tại sân khấu thể hình lớn nhất hành tinh

Mr. Olympia 2026 vừa khép lại với hàng loạt khoảnh khắc bùng nổ, quy tụ những vận động viên thể hình chuyên nghiệp xuất sắc nhất đến từ khắp năm châu. Khác với xu hướng chỉ chạy theo khối lượng cơ khổng lồ của thập kỷ trước, ban giám khảo IFBB Pro năm nay tiếp tục chấm điểm rất chặt ở tiêu chí tỷ lệ đối xứng, độ kiểm soát vòng eo và độ sắc nét cơ bắp dưới ánh đèn sân khấu.

## Điểm nhấn ở hạng mục Men''s Open

Ở nội dung danh giá nhất Men''s Open, các màn so kè ở vòng Pre-judging diễn ra căng thẳng đến phút cuối. Nhóm dẫn đầu đều thể hiện sự cải thiện rõ rệt ở độ dày lưng giữa, cơ đùi sau và khả năng giữ vòng bụng gọn gàng trong các tư thế chuyển tiếp.

- **Tỷ lệ chữ V chuẩn mực:** Những vận động viên sở hữu bờ vai rộng kết hợp vòng eo nhỏ tiếp tục chiếm ưu thế tuyệt đối trước khối lượng cơ đơn thuần.
- **Độ chín cơ bắp và độ khô:** Sự ổn định trong giai đoạn Peak Week giúp nhóm đầu giữ được độ căng cơ trọn vẹn từ vòng loại đến đêm chung kết.
- **Trình diễn tự do giàu cảm xúc:** Các bài posing kinh điển mang hơi thở thẩm mỹ cổ điển nhận được sự cổ vũ nồng nhiệt từ khán đài.

## Classic Physique và bài học cho người tập phong trào

Hạng mục Classic Physique tiếp tục là tâm điểm thu hút lượng người theo dõi đông đảo nhất nhờ vẻ đẹp hài hòa, truyền cảm hứng mạnh mẽ tới cộng đồng tập gym toàn cầu. Từ giáo án của các nhà vô địch, hội viên RoGym có thể rút ra ba nguyên tắc cốt lõi để áp dụng ngay vào lịch tập hằng tuần: ưu tiên biên độ chuyển động chuẩn xác, cân bằng nhóm cơ trước–sau và duy trì kỷ luật dinh dưỡng xuyên suốt nhiều tháng thay vì ép cân cấp tốc.', 'fitness_news'::"public"."news_category", 'published'::"public"."news_status", true, 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80', '2026-12-17T02:00:00.000Z'::timestamp, '2026-12-17T02:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('arnold-classic-2026-diem-nhan-ky-thuat-tao-khoi-va-tieu-chi-ifbb', 'Arnold Classic 2026: Điểm nhấn kỹ thuật tạo khối và tiêu chí chấm điểm mới của IFBB Pro', 'Giải đấu uy tín thứ hai thế giới Arnold Classic 2026 mang đến góc nhìn mới về cách các VĐV hàng đầu tối ưu mật độ cơ bắp và khả năng kiểm soát cơ thể trên sân khấu.', '## Sức hút không giảm nhiệt của lễ hội thể thao Arnold Sports Festival

Được tổ chức tại Columbus, Ohio, Arnold Classic 2026 một lần nữa khẳng định vị thế là bàn đạp quan trọng nhất trước thềm Mr. Olympia. Bên cạnh các nội dung thể hình chuyên nghiệp, sự kiện còn kết hợp các bộ môn sức mạnh như Powerlifting và Strongman, tạo nên bức tranh toàn diện về ngành thể hình hiện đại.

## Những thay đổi đáng chú ý trong cách chấm điểm

Ban giám khảo IFBB Pro nhấn mạnh sự cân bằng toàn diện từ trên xuống dưới, đặc biệt không bỏ qua những nhóm cơ thường bị xem nhẹ như bắp chân, cầu vai dưới và độ sâu rãnh cơ đùi sau.

- **Độ kiểm soát nhịp thở và cơ lõi:** Các VĐV phải giữ tư thế đứng nghỉ gọn gàng, tránh tình trạng phình bụng khi đứng giữa các lượt gọi so sánh.
- **Sự đồng nhất giữa phần thân trên và thân dưới:** Những thí sinh có cơ tứ đầu đùi và cơ mông–đùi sau phát triển hài hòa với phần vai ngực ghi điểm rất cao.
- **Chiến lược dinh dưỡng khoa học hơn:** Xu hướng nạp tinh bột có kiểm soát trước ngày thi giúp cơ bắp căng tròn nhưng vẫn giữ đường nét tách thớ rõ rệt.

## Ứng dụng thực tế tại phòng tập

Dù bạn không hướng tới thi đấu chuyên nghiệp, triết lý tập luyện cân đối của Arnold Classic vẫn rất đáng học hỏi. Hãy rà soát lại giáo án hiện tại cùng HLV tại RoGym để chắc chắn rằng nhóm cơ lưng, đùi sau và cơ lõi đang nhận đủ khối lượng tập tương xứng với cơ ngực và tay trước.', 'fitness_news'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=80', '2026-12-15T03:00:00.000Z'::timestamp, '2026-12-15T03:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('doi-tuyen-the-hinh-viet-nam-ghi-dau-an-tai-giai-vo-dich-chau-a-abbf', 'Đội tuyển Thể hình Việt Nam ghi dấu ấn mạnh mẽ tại Giải Vô địch Thể hình Châu Á (ABBF)', 'Các lực sĩ Việt Nam tiếp tục khẳng định vị thế hàng đầu khu vực với nhiều tấm huy chương quý giá ở các hạng cân nam, nữ và nội dung Men Physique.', '## Niềm tự hào của thể hình Việt Nam trên đấu trường châu lục

Tại Giải Vô địch Thể hình và Fitness Châu Á (ABBF) mùa giải mới nhất, đoàn vận động viên Việt Nam đã thi đấu đầy bản lĩnh trước hơn 25 quốc gia và vùng lãnh thổ. Với nền tảng kỹ thuật chắc chắn cùng chiến thuật điểm rơi phong độ hợp lý, đội tuyển tiếp tục góp mặt trong nhóm dẫn đầu bảng tổng sắp huy chương.

## Yếu tố tạo nên thành công của các tuyển thủ

Điểm sáng lớn nhất của đội tuyển năm nay nằm ở sự kết hợp giữa kinh nghiệm thi đấu quốc tế của các lực sĩ kỳ cựu và sức trẻ bùng nổ ở các nội dung Fitness, Men''s Physique và Bikini Fitness.

- **Quy trình chuẩn bị bài bản:** Chu kỳ siết cơ kéo dài 16–20 tuần giúp VĐV giảm mỡ sâu mà vẫn bảo toàn tối đa khối lượng cơ nạc.
- **Khoa học phục hồi và dinh dưỡng:** Đội ngũ chuyên gia theo dõi sát chỉ số điện giải, giấc ngủ và phân bổ vi chất cho từng giai đoạn tải nặng.
- **Bản lĩnh sân khấu tự tin:** Khả năng tạo dáng dứt khoát và giao tiếp bằng ánh mắt giúp các bài thi của tuyển thủ Việt Nam nổi bật trong những lượt so kè ngang tài ngang sức.

## Nguồn cảm hứng cho cộng đồng tập luyện trong nước

Thành tích ấn tượng tại đấu trường châu Á là minh chứng rằng người Việt hoàn toàn có thể xây dựng hình thể đẳng cấp quốc tế khi tập luyện đúng phương pháp và kiên trì đủ lâu. RoGym luôn đồng hành cùng mọi hội viên trên hành trình chinh phục phiên bản khỏe mạnh và tự tin hơn mỗi ngày.', 'fitness_news'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80', '2026-12-12T04:00:00.000Z'::timestamp, '2026-12-12T04:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('xu-huong-hybrid-training-va-hyrox-2026-suc-manh-ket-hop-suc-ben', 'Xu hướng Hybrid Training & HYROX 2026: Khi sức mạnh thể hình kết hợp sức bền tim mạch', 'Vì sao mô hình tập luyện Hybrid kết hợp tạ nặng và chạy bền kiểu HYROX đang bùng nổ khắp các phòng gym toàn cầu trong năm 2026?', '## Từ tập tạ đơn thuần đến vận động viên đa năng (Hybrid Athlete)

Trong năm 2026, làn sóng **Hybrid Training** và các giải đấu thể lực **HYROX** đã trở thành hiện tượng toàn cầu, thu hút hàng trăm nghìn người tập từ châu Âu, Mỹ đến châu Á. Thay vì tách biệt hoàn toàn giữa người tập tạ tăng cơ và người chạy bộ tăng sức bền, thế hệ gymer mới hướng tới một cơ thể vừa cơ bắp thẩm mỹ vừa bền bỉ, linh hoạt trong mọi hoạt động.

## Cấu trúc điển hình của một lịch tập Hybrid cân bằng

Để vừa cải thiện sức mạnh nền tảng vừa nâng cao chỉ số VO2 Max mà không rơi vào trạng thái quá tải, người tập cần sắp xếp khối lượng thông minh trong tuần:

- **3–4 buổi tập kháng lực (Strength & Hypertrophy):** Tập trung vào các bài đa khớp như Squat, Deadlift, Overhead Press, Pull-up và các bài bổ trợ tạo khối cơ.
- **2 buổi tim mạch vùng nhịp tim Zone 2:** Chạy bộ, đạp xe hoặc chèo máy (Rowing) 35–45 phút ở cường độ vừa giúp cải thiện hệ tim mạch và hỗ trợ phục hồi giữa các buổi tập nặng.
- **1 buổi điều kiện thể lực (Conditioning):** Kết hợp đẩy xe trượt Sled Push, mang tạ Farmer Carry, Burpee Broad Jump mô phỏng chặng thi HYROX.

## Lưu ý dinh dưỡng khi tăng khối lượng vận động

Tập luyện Hybrid tiêu hao nhiều năng lượng hơn đáng kể so với chỉ tập tạ thông thường. Hãy đảm bảo bổ sung đủ tinh bột chất lượng trước buổi tập và bù nước kèm điện giải để giữ hiệu suất ổn định suốt tuần.', 'fitness_news'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1200&q=80', '2026-12-09T02:30:00.000Z'::timestamp, '2026-12-09T02:30:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('uu-dai-mua-le-hoi-cuoi-nam-giam-den-25-goi-6-12-thang', 'Ưu đãi mùa lễ hội cuối năm: Giảm đến 25% khi đăng ký hoặc gia hạn gói 6–12 tháng', 'Đón mùa lễ hội rực rỡ cùng chương trình ưu đãi lớn nhất năm tại RoGym: tiết kiệm ngay đến 25% học phí gói tập dài hạn kèm quyền lợi bảo lưu linh hoạt.', '## Đừng chờ đến năm mới để bắt đầu mục tiêu hình thể

Cuối năm là thời điểm bận rộn nhưng cũng là cơ hội tốt nhất để bạn khóa mức giá ưu đãi và duy trì nhịp tập luyện đều đặn bước sang năm mới. Từ hôm nay đến hết tháng 12, RoGym triển khai chương trình **Ưu đãi Mùa Lễ Hội** dành cho cả hội viên mới lẫn hội viên gia hạn sớm.

## Chi tiết quyền lợi ưu đãi

Tất cả gói tập dài hạn đăng ký hoặc gia hạn trong thời gian diễn ra chương trình đều được áp dụng mức chiết khấu trực tiếp ngay trên hệ thống:

- **Gói 6 tháng (Standard & Premium):** Giảm trực tiếp **15%** trên giá niêm yết, tặng kèm 1 buổi đo và phân tích chỉ số InBody chuyên sâu cùng HLV.
- **Gói 12 tháng (Full Access & Diamond):** Giảm trực tiếp **25%**, tặng kèm 2 buổi hướng dẫn kỹ thuật cùng PT cá nhân và quyền bảo lưu tối đa 30 ngày trong dịp nghỉ lễ.
- **Áp dụng thanh toán linh hoạt:** Hỗ trợ thanh toán trực tiếp tại quầy lễ tân hoặc gia hạn nhanh ngay trong mục **Gói tập** trên ứng dụng hội viên RoGym.

## Cách nhận ưu đãi nhanh nhất

Hội viên chỉ cần mở mục **Gói tập → Gia hạn gói** hoặc liên hệ quầy lễ tân RoGym để nhân viên tư vấn gói phù hợp nhất với lịch trình của bạn. Số lượng suất ưu đãi kèm buổi tập PT có hạn — hãy giữ suất ngay hôm nay!', 'promotion'::"public"."news_category", 'published'::"public"."news_status", true, 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80', '2026-12-18T01:00:00.000Z'::timestamp, '2026-12-18T01:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('dac-quyen-goi-pt-1-kem-1-tang-3-buoi-inbody-va-thuc-don', 'Đặc quyền gói PT 1-kèm-1: Tặng thêm 3 buổi đo InBody & thiết kế thực đơn cá nhân hóa', 'Đăng ký lộ trình tập luyện 1-kèm-1 cùng đội ngũ huấn luyện viên chứng chỉ quốc tế tại RoGym để nhận trọn bộ phân tích chỉ số cơ thể và giáo án dinh dưỡng riêng.', '## Rút ngắn một nửa thời gian đạt mục tiêu với lộ trình cá nhân hóa

Rất nhiều hội viên chăm chỉ đến phòng tập mỗi ngày nhưng kết quả thay đổi hình thể vẫn chững lại do kỹ thuật chưa tối ưu, mức tạ thiếu tiến triển hoặc chế độ ăn chưa phù hợp với mục tiêu. Chương trình **Đặc quyền PT 1-kèm-1** tháng này giúp bạn giải quyết trọn vẹn cả ba yếu tố: tập luyện, đo lường và dinh dưỡng.

## Gói quà tặng kèm khi đăng ký từ 12 buổi PT trở lên

- **03 lượt đo và đọc chỉ số InBody định kỳ:** Theo dõi sát tỷ lệ phần trăm mỡ cơ thể, khối lượng cơ xương từng vùng (tay, chân, thân mình) và mức chuyển hóa cơ bản BMR.
- **Giáo án tập luyện số hóa trên app RoGym:** Xem trước bài tập, số hiệp, mức tạ mục tiêu và lưu nhật ký từng buổi tập ngay trên điện thoại hoặc LINE LIFF.
- **Thực đơn dinh dưỡng cá nhân hóa theo Macro:** HLV thiết kế chi tiết lượng Calo, Protein, Carb, Fat theo từng bữa ăn và gửi nhắc bữa tự động qua LINE.

## Đăng ký buổi đánh giá thể lực ban đầu

Bạn có thể chọn HLV phù hợp ngay trong mục **Chọn PT** trên ứng dụng RoGym hoặc trao đổi trực tiếp với bộ phận tư vấn tại quầy lễ tân để sắp xếp lịch đánh giá thể lực đầu vào hoàn toàn miễn phí.', 'promotion'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80', '2026-12-14T02:00:00.000Z'::timestamp, '2026-12-14T02:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('chuong-trinh-gioi-thieu-ban-tap-nhan-ngay-voucher-50', 'Chương trình Giới thiệu bạn tập — Nhận ngay voucher ưu đãi 50% kỳ gia hạn tiếp theo', 'Tập cùng bạn thân vui hơn, có động lực hơn và tiết kiệm hơn: chia sẻ mã giới thiệu cá nhân trên Dashboard để nhận ngay voucher giảm giá tự động từ RoGym.', '## Có bạn đồng hành, tỷ lệ duy trì lịch tập tăng gấp đôi

Các nghiên cứu về thói quen thể thao cho thấy người tập cùng bạn bè có tỷ lệ hoàn thành mục tiêu 12 tuần cao hơn gần gấp đôi so với tập một mình. Để lan tỏa tinh thần sống khỏe trong cộng đồng, RoGym áp dụng chính sách **Giới thiệu bạn tập (Referral Reward)** hoàn toàn tự động ngay trên ứng dụng hội viên.

## Cách tham gia chỉ với 3 bước đơn giản

- **Bước 1:** Truy cập mục **Ưu đãi & Giới thiệu** ngay trên Dashboard hoặc trang Hồ sơ cá nhân để sao chép mã giới thiệu riêng của bạn.
- **Bước 2:** Gửi mã cho bạn bè, đồng nghiệp khi họ đăng ký tài khoản và kích hoạt gói tập đầu tiên tại RoGym.
- **Bước 3:** Ngay khi giao dịch thanh toán của người được giới thiệu hoàn tất, hệ thống tự động cấp **voucher ưu đãi giảm 50%** vào ví ưu đãi của bạn kèm thông báo qua ứng dụng.

## Lưu ý sử dụng mã ưu đãi

Mỗi mã thưởng cá nhân đều được quản lý minh bạch trong tài khoản hội viên, dễ dàng áp dụng chỉ bằng một chạm ở bước thanh toán gia hạn gói. Đừng quên kiểm tra thời hạn hiệu lực của từng voucher trong mục Ưu đãi để không bỏ lỡ quyền lợi của mình!', 'promotion'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80', '2026-12-10T03:00:00.000Z'::timestamp, '2026-12-10T03:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('thong-bao-nang-cap-khu-free-weights-ta-dia-olympic-va-rack-moi', 'Thông báo nâng cấp khu Free Weights với dàn tạ đĩa Olympic & Power Rack mới tại RoGym', 'RoGym chính thức hoàn tất lắp đặt 4 bộ Power Rack chuẩn thi đấu, sàn cao su chống chấn mới và bộ tạ đĩa bọc cao su Olympic tại khu vực tập tạ tự do.', '## Trải nghiệm tập luyện an toàn và chuyên nghiệp hơn mỗi ngày

Lắng nghe góp ý từ hội viên trong các khung giờ cao điểm buổi chiều tối, Ban quản lý RoGym đã hoàn tất đợt nâng cấp lớn tại khu vực **Free Weights (Tầng 2)** và chính thức đưa vào vận hành phục vụ hội viên từ tuần này.

## Danh mục thiết bị vừa được bổ sung

- **04 khung Power Rack chuẩn thi đấu:** Trang bị chốt an toàn (Safety Spotter Arms) dễ điều chỉnh theo từng chiều cao, thanh đòn Olympic 20kg độ nhám tiêu chuẩn và giá giữ tạ tích hợp.
- **Bộ tạ đĩa Bumper Plate mới:** Đầy đủ các mức từ 1.25kg, 2.5kg đến 25kg giúp hội viên dễ dàng thực hiện nguyên tắc tăng tải vi mô (Micro-loading).
- **Thảm cao su giảm chấn dày 30mm:** Hấp thụ lực va đập tốt, giảm tiếng ồn khi thực hiện Deadlift và bảo vệ khớp cổ chân, đầu gối của người tập.
- **Bổ sung thêm 3 ghế tập đa năng điều chỉnh góc nghiêng:** Rút ngắn thời gian chờ ghế trong khung giờ từ 17:30 đến 20:00.

## Chung tay giữ gìn không gian tập luyện văn minh

Ban quản lý rất mong quý hội viên tiếp tục giữ thói quen trả tạ đúng vị trí sau khi kết thúc hiệp tập và dùng khăn trải ghế tập. Mọi góp ý về thiết bị, bạn có thể gửi trực tiếp trong mục **Phản hồi** để đội kỹ thuật xử lý trong vòng 24 giờ.', 'gym_announcement'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80', '2026-12-16T01:30:00.000Z'::timestamp, '2026-12-16T01:30:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('lich-hoat-dong-dip-le-tet-duong-lich-va-huong-dan-checkin-qr', 'Lịch hoạt động dịp lễ Tết Dương lịch & hướng dẫn check-in QR nhanh qua LINE', 'Thông báo khung giờ mở cửa dịp lễ cuối năm và mẹo mở mã QR check-in một chạm qua LINE LIFF để vào tập không phải chờ đợi.', '## Khung giờ hoạt động của RoGym dịp lễ Tết Dương lịch

Nhằm giúp hội viên chủ động sắp xếp lịch tập luyện và nghỉ ngơi cùng gia đình trong kỳ nghỉ lễ sắp tới, Ban quản lý RoGym trân trọng thông báo lịch hoạt động chi tiết như sau:

- **Ngày 31/12:** Mở cửa từ **05:30 đến 19:00** (lượt check-in cuối lúc 18:15).
- **Ngày 01/01 (Tết Dương lịch):** Mở cửa khung giờ lễ từ **07:00 đến 18:00**. Toàn bộ khu vực tạ, Cardio và phòng tắm hoạt động bình thường.
- **Từ ngày 02/01 trở đi:** Hoạt động trở lại theo khung giờ tiêu chuẩn **05:30 đến 22:00** hằng ngày.

## Mẹo check-in nhanh trong 3 giây bằng LINE LIFF

Để hạn chế xếp hàng tại quầy lễ tân trong các khung giờ đông khách, hội viên có thể check-in tự động bằng mã QR:

- Mở tài khoản chính thức **RoGym trên LINE** và chạm vào nút **Check-in** trên Rich Menu.
- Quét mã QR đặt tại cổng vào để hệ thống tự động ghi nhận điểm danh và cập nhật thống kê số buổi tập trong tháng ngay trên Dashboard.
- Các buổi tập PT trong ngày lễ sẽ được HLV chủ động xác nhận lại lịch trước 48 giờ qua hệ thống đặt lịch và thông báo LINE.

Chúc toàn thể hội viên một mùa lễ an lành, tràn đầy năng lượng!', 'gym_announcement'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1200&q=80', '2026-12-13T02:00:00.000Z'::timestamp, '2026-12-13T02:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('quy-dinh-an-toan-su-dung-khu-vuc-sauna-phong-tam-va-tu-do', 'Quy định an toàn sử dụng khu vực Sauna, phòng tắm và tủ đồ cá nhân mới cập nhật', 'Một số lưu ý quan trọng về thời gian xông hơi an toàn, bảo quản tư trang và khung giờ vệ sinh khử khuẩn định kỳ tại khu vực Locker.', '## Đảm bảo trải nghiệm thư giãn an toàn sau buổi tập

Khu vực phòng tắm nóng lạnh, phòng xông hơi khô (Sauna) và tủ đồ cá nhân là không gian giúp hội viên thư giãn cơ bắp và tái tạo năng lượng sau mỗi buổi tập cường độ cao. Ban quản lý cập nhật một số lưu ý an toàn để mọi hội viên đều có trải nghiệm trọn vẹn nhất.

## Hướng dẫn sử dụng phòng xông hơi Sauna đúng cách

- **Nghỉ ngơi 10–15 phút sau tập nặng** trước khi vào phòng xông để nhịp tim ổn định, tránh tình trạng hạ huyết áp đột ngột.
- **Thời lượng khuyến nghị:** Mỗi lượt xông kéo dài từ **10 đến 15 phút**, uống đủ nước lọc hoặc nước điện giải trước và sau khi ra khỏi phòng xông.
- **Không mang thiết bị điện tử, trang sức kim loại** hoặc đổ tinh dầu lạ lên đá nóng nhằm đảm bảo an toàn điện và chất lượng không khí chung.

## Bảo quản tư trang và lịch vệ sinh định kỳ

- Hội viên vui lòng kiểm tra kỹ khóa tủ trước khi rời khu vực Locker và **không để qua đêm** các vật dụng cá nhân (hệ thống tủ được mở kiểm tra vệ sinh vào 22:30 hằng ngày).
- Khung giờ khử khuẩn nhanh phòng tắm diễn ra từ **13:30 đến 14:00** mỗi ngày; mong quý hội viên thông cảm và sắp xếp thời gian phù hợp.', 'gym_announcement'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=1200&q=80', '2026-12-08T05:00:00.000Z'::timestamp, '2026-12-08T05:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('nguyen-tac-progressive-overload-tang-tai-thong-minh-khong-chan-thuong', 'Nguyên tắc Progressive Overload: Cách tăng tải thông minh để tăng cơ không chấn thương', 'Tăng mức tạ không phải là cách duy nhất để áp dụng quá tải lũy tiến. Tìm hiểu 4 biến số giúp bạn phá vỡ ngưỡng chững cơ một cách an toàn và bền vững.', '## Vì sao tập chăm chỉ nhiều tháng nhưng cơ bắp vẫn đứng yên?

Cơ thể con người có khả năng thích nghi cực kỳ nhanh. Nếu bạn liên tục nâng cùng một mức tạ, cùng số lần lặp và cùng nhịp độ trong suốt nhiều tháng, hệ thần kinh và sợi cơ sẽ không còn nhận đủ tín hiệu cần thiết để phát triển lớn hơn hay khỏe hơn. Đó chính là lý do **Progressive Overload (Quá tải lũy tiến)** là nền tảng số một của mọi giáo án tăng cơ khoa học.

## 4 cách tạo quá tải lũy tiến an toàn hơn việc chỉ cố nhồi tạ nặng

- **Tăng số lần lặp (Double Progression):** Giả sử mục tiêu là 3 hiệp x 8–12 lần với mức tạ 20kg. Hãy giữ nguyên 20kg cho đến khi bạn hoàn thành trọn vẹn 3 hiệp x 12 lần đúng kỹ thuật, sau đó mới tăng lên 22.5kg và bắt đầu lại ở mốc 8 lần.
- **Cải thiện biên độ và kiểm soát pha hạ tạ (Tempo):** Hạ tạ chậm 2–3 giây có kiểm soát giúp tăng thời gian cơ chịu áp lực (Time Under Tension) mà không gây thêm sức ép quá mức lên khớp.
- **Tăng tổng khối lượng tập có kế hoạch:** Bổ sung thêm 1 hiệp chất lượng cho nhóm cơ ưu tiên sau mỗi 3–4 tuần tập ổn định.
- **Ghi chép nhật ký tập luyện đều đặn:** Tính năng **Nhật ký tập** trên ứng dụng RoGym giúp bạn nhìn rõ mức tạ và số rep của buổi trước để đặt mục tiêu nhỏ nhưng chắc chắn cho buổi hôm nay.

## Khi nào cần giảm tải (Deload)?

Cứ sau 6–8 tuần tập nặng liên tục, nếu bạn thấy mỏi khớp kéo dài, ngủ kém hoặc hụt sức rõ rệt, hãy dành 1 tuần giảm 30–40% khối lượng tập để hệ thần kinh phục hồi hoàn toàn trước chu kỳ bứt phá mới.', 'training_nutrition'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=80', '2026-12-15T06:00:00.000Z'::timestamp, '2026-12-15T06:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bo-sung-protein-sau-buoi-tap-cua-so-dong-hoa-co-quan-trong-nhu-ban-nghi', 'Bổ sung Protein sau buổi tập: Cửa sổ đồng hóa có thực sự quan trọng như bạn nghĩ?', 'Giải mã bằng chứng khoa học dinh dưỡng thể thao mới nhất về thời điểm nạp đạm, tổng lượng protein mỗi ngày và cách phân bổ bữa ăn tối ưu tổng hợp cơ bắp.', '## Hiểu đúng về "cửa sổ đồng hóa 30 phút"

Trước đây, nhiều người tập gym tin rằng nếu không uống ngay một bình Whey Protein trong vòng 30 phút sau khi đặt tạ xuống thì cả buổi tập coi như uổng phí. Tuy nhiên, các nghiên cứu tổng hợp mới nhất về dinh dưỡng thể thao chỉ ra rằng quá trình tăng nhạy cảm tổng hợp protein cơ bắp thực tế kéo dài từ **24 đến 48 giờ** sau buổi tập kháng lực.

## Thứ tự ưu tiên thực sự để tối ưu tăng cơ giảm mỡ

- **Ưu tiên 1 — Tổng lượng Protein cả ngày:** Phần lớn người tập gym cần khoảng **1.6g đến 2.2g protein/kg cân nặng/ngày** (ví dụ người nặng 65kg nên nạp khoảng 105–140g protein mỗi ngày).
- **Ưu tiên 2 — Phân bổ đều qua 3–5 bữa ăn:** Mỗi bữa nên chứa từ **25–40g protein chất lượng cao** (ức gà, cá hồi, thịt bò nạc, trứng, sữa chua Hy Lạp, đậu phụ hoặc Whey) cách nhau khoảng 3–4 tiếng để kích thích tổng hợp cơ đều đặn.
- **Ưu tiên 3 — Thời điểm quanh buổi tập:** Nếu bạn tập khi bụng đói buổi sáng hoặc đã cách bữa ăn trước trên 4 giờ, việc nạp protein kết hợp tinh bột trong vòng 60–90 phút sau tập vẫn rất hữu ích để hạn chế dị hóa cơ và nạp lại glycogen.

## Gợi ý bữa ăn sau tập nhanh gọn

Một phần cơm gạo lứt 150g + 150g ức gà hoặc cá áp chảo + rau xanh, hoặc 1 muỗng Whey Protein kèm 1 quả chuối chín là lựa chọn đơn giản, dễ tiêu hóa và cân đối dưỡng chất cho ngày bận rộn.', 'training_nutrition'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80', '2026-12-11T04:00:00.000Z'::timestamp, '2026-12-11T04:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('giac-ngu-va-phuc-hoi-co-bap-5-thoi-quen-toi-uu-hormone-tu-nhien', 'Giấc ngủ và phục hồi cơ bắp: 5 thói quen giúp tối ưu hormone tăng trưởng tự nhiên', 'Cơ bắp không lớn lên trong phòng tập mà phát triển khi bạn ngủ sâu. Khám phá tác động của thiếu ngủ lên mỡ thừa, sức mạnh và 5 cách cải thiện giấc ngủ ngay tối nay.', '## Bạn tập đủ nặng, ăn đủ đạm nhưng vẫn mệt mỏi và khó giảm mỡ?

Câu trả lời rất thường nằm ở **chất lượng giấc ngủ**. Khi bạn ngủ dưới 6 tiếng mỗi đêm kéo dài, nồng độ hormone căng thẳng Cortisol tăng cao trong khi hormone tăng trưởng (GH) và Testosterone nội sinh suy giảm rõ rệt. Hệ quả là khả năng sửa chữa sợi cơ chậm lại, cảm giác thèm đồ ngọt tăng mạnh vào hôm sau và nguy cơ chấn thương trong phòng tập tăng lên đáng kể.

## 5 thói quen thực tế giúp nâng chất lượng giấc ngủ sâu

- **Cố định giờ đi ngủ và thức dậy:** Duy trì độ lệch không quá 45 phút giữa ngày thường và cuối tuần giúp đồng hồ sinh học tiết Melatonin tự nhiên đúng giờ.
- **Ngưng Caffeine trước giờ ngủ ít nhất 8 tiếng:** Cà phê hoặc Pre-workout dùng lúc 18:00 vẫn còn tới một nửa lượng caffeine trong máu vào nửa đêm, làm giảm đáng kể giai đoạn ngủ sâu.
- **Hạ ánh sáng và rời màn hình 45 phút trước khi ngủ:** Chuyển sang đọc sách giấy, giãn cơ nhẹ (Mobility) hoặc hít thở sâu để đưa hệ thần kinh về trạng thái thư giãn.
- **Giữ phòng ngủ mát mẻ và tối:** Nhiệt độ phòng khoảng 22–24°C giúp cơ thể dễ dàng hạ thân nhiệt lõi để đi vào giấc ngủ nhanh hơn.
- **Tránh ăn quá no sát giờ ngủ:** Kết thúc bữa tối trước khi lên giường 2–3 giờ giúp hệ tiêu hóa không phải làm việc quá tải giữa đêm.

Hãy xem giấc ngủ 7–8 giờ mỗi đêm là một phần bắt buộc trong giáo án tập luyện của bạn — kết quả trên vóc dáng sẽ thay đổi rõ rệt chỉ sau 2 tuần!', 'training_nutrition'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80', '2026-12-06T03:00:00.000Z'::timestamp, '2026-12-06T03:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('workshop-ky-thuat-squat-bench-press-deadlift-chuan-thi-dau', 'Workshop kỹ thuật Squat, Bench Press & Deadlift chuẩn thi đấu cùng HLV trưởng RoGym', 'Tham gia buổi thực hành chuyên sâu miễn phí dành riêng cho hội viên RoGym vào sáng Chủ nhật để chỉnh form chuẩn xác cho 3 bài tập nền tảng Big 3.', '## Chỉnh sửa form tận tay — Nâng tạ nặng hơn và bảo vệ cột sống

Squat, Bench Press và Deadlift (Big 3) là ba bài tập đa khớp mang lại hiệu quả xây dựng sức mạnh và phát triển tổng thể cơ bắp cao nhất. Tuy nhiên, chỉ một sai lệch nhỏ ở góc bàn chân, điểm đặt thanh đòn hay kỹ thuật nén hơi ổ bụng (Bracing) cũng có thể khiến bạn đau thắt lưng, đau vai hoặc kẹt mức tạ suốt nhiều tháng.

## Nội dung chính của buổi Workshop (120 phút thực hành)

Dưới sự hướng dẫn trực tiếp của đội ngũ HLV trưởng RoGym, hội viên sẽ lần lượt trải nghiệm 3 phần thực hành trực tiếp trên sàn tập:

- **Phần 1 — Kỹ thuật thở & nén hơi lõi (Bracing):** Thực hành kích hoạt cơ lõi 360 độ bảo vệ cột sống thắt lưng trước mọi mức tạ nặng.
- **Phần 2 — Tối ưu Squat & Deadlift theo tỷ lệ xương cá nhân:** Xác định độ rộng chân, góc mũi chân và đường đi thanh đòn thẳng đứng phù hợp với chiều dài xương đùi của từng người.
- **Phần 3 — Thiết lập tư thế Bench Press an toàn cho khớp vai:** Kỹ thuật cố định xương bả vai, tạo độ cong lưng sinh lý và lực đẩy từ chân (Leg Drive).

## Thời gian và cách đăng ký tham dự

- **Thời gian:** 08:30 – 10:30, Chủ nhật tuần tới tại khu vực Free Weights Tầng 2 RoGym.
- **Đối tượng:** Miễn phí 100% cho toàn bộ hội viên RoGym (giới hạn 25 suất để HLV kèm trực tiếp từng người).
- **Đăng ký:** Nhắn tên tại quầy lễ tân hoặc đặt chỗ trực tiếp với HLV phụ trách của bạn trước ngày Thứ Sáu.', 'event'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1200&q=80', '2026-12-16T07:00:00.000Z'::timestamp, '2026-12-16T07:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('thu-thach-30-ngay-transformation-challenge-khoi-dong-nam-moi', 'Thử thách 30 ngày Transformation Challenge tại RoGym — Khởi động năm mới bứt phá hình thể', 'Cộng đồng hội viên RoGym cùng nhau chinh phục 30 ngày tập luyện kỷ luật, đo chỉ số InBody đầu–cuối và rinh về giải thưởng gói tập cùng quà tặng thể thao hấp dẫn.', '## 30 ngày kỷ luật để tạo nên bước ngoặt vóc dáng đầu năm

Bạn muốn tìm một cú hích thật mạnh để chấm dứt sự trì hoãn và xây dựng thói quen sống khỏe bền vững? **RoGym 30-Day Transformation Challenge** chính thức mở cổng đăng ký dành cho mọi hội viên — dù mục tiêu của bạn là giảm mỡ bụng, tăng cơ nạc hay đơn giản là vượt qua giới hạn của chính mình.

## Thể lệ tham gia đơn giản và công bằng

Để đảm bảo mọi cấp độ từ người mới bắt đầu đến người tập lâu năm đều có cơ hội chiến thắng, ban tổ chức chấm điểm dựa trên **tỷ lệ cải thiện thực tế** kết hợp **mức độ chuyên cần**:

- **Đo InBody đầu vào & đầu ra:** Ghi nhận tỷ lệ giảm phần trăm mỡ cơ thể và tăng khối lượng cơ xương sau trọn vẹn 30 ngày.
- **Tích lũy tối thiểu 16 buổi check-in:** Hệ thống điểm danh QR trên ứng dụng RoGym tự động thống kê số buổi tập hợp lệ của từng thí sinh.
- **Hỗ trợ xuyên suốt từ đội ngũ HLV:** Người tham gia được nhận tài liệu gợi ý lịch tập mẫu 4 buổi/tuần và khung dinh dưỡng chuẩn theo nhóm mục tiêu.

## Cơ cấu giải thưởng hấp dẫn

- **01 Giải Nhất:** Tặng 03 tháng gia hạn gói Premium + 05 buổi PT 1-kèm-1.
- **02 Giải Nhì:** Tặng 01 tháng gia hạn gói tập + bộ phụ kiện tập luyện RoGym chính hãng.
- **Toàn bộ người hoàn thành 16 buổi check-in:** Nhận huy hiệu kỷ niệm và 01 lượt đo phân tích InBody miễn phí.

Hãy đến quầy lễ tân đăng ký đo chỉ số đầu vào ngay từ tuần này để sẵn sàng xuất phát cùng hàng trăm hội viên RoGym khác!', 'event'::"public"."news_category", 'published'::"public"."news_status", false, 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=1200&q=80', '2026-12-11T08:00:00.000Z'::timestamp, '2026-12-11T08:00:00.000Z'::timestamp, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE SET
  "title" = EXCLUDED."title",
  "summary" = EXCLUDED."summary",
  "content" = EXCLUDED."content",
  "category" = EXCLUDED."category",
  "status" = EXCLUDED."status",
  "is_pinned" = EXCLUDED."is_pinned",
  "cover_image_url" = EXCLUDED."cover_image_url",
  "published_at" = EXCLUDED."published_at",
  "deleted_at" = NULL,
  "updated_at" = CURRENT_TIMESTAMP;

COMMIT;

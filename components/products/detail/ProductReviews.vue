<template>
  <section class="reviews-showcase">
    <div class="reviews-heading">
      <span v-if="label" class="reviews-pill">{{ label }}</span>
      <h2 v-if="header">{{ header }}</h2>
      <p v-if="description">{{ description }}</p>
    </div>

    <div
      class="reviews-slider"
      v-if="reviewsToDisplay.length > 0 && !loading"
      @wheel.prevent="handleReviewWheel"
    >
      <div class="review-slide">
        <article
          class="review-card"
          v-for="(rate, index) in visibleReviews"
          :key="rate.id"
        >
          <div class="review-top">
            <div class="quote-mark">
              <img
                src="@/assets/images/quote.svg"
                alt="Quote mark"
                class="img-fluid"
              />
            </div>
            <div class="review-user">
              <div
                v-if="getReviewerInitial(rate)"
                class="review-avatar"
                :class="`avatar-${(currentPage * visibleCount + index) % 4}`"
              >
                {{ getReviewerInitial(rate) }}
              </div>
              <img
                v-else-if="rate?.avatar"
                :src="rate.avatar"
                :alt="getReviewerName(rate)"
                class="review-avatar review-avatar-img"
                width="54"
                height="54"
                loading="lazy"
                @error="handleAvatarError"
              />
              <div>
                <h3>{{ getReviewerName(rate) }}</h3>
                <span v-if="rate?.user_type">{{ rate.user_type }}</span>
              </div>
            </div>
          </div>

          <Rating
            :model-value="normalizeRate(rate.rate)"
            class="x-small product_rating review-rating ms-auto"
            readonly
            :cancel="false"
          />
          <p class="review-comment">{{ rate?.comment }}</p>
          <time class="review-date me-auto">{{ rate?.created_at }}</time>
        </article>
      </div>
    </div>

    <div class="review-dots" v-if="hasReviewSlider && !loading">
      <button
        v-for="page in pageCount"
        :key="page"
        type="button"
        :class="{ active: currentPage === page - 1 }"
        :aria-label="`Review slide ${page}`"
        @click="goToReviewPage(page - 1)"
      ></button>
    </div>

    <button
      type="button"
      class="reviews-more"
      v-if="hasApiReviews && !loading && !allReviewsLoaded"
      @click="$emit('load-more')"
    >
      {{ $t("Products.show_more_reviews") }}
    </button>

    <div v-if="loading" class="reviews-loading">
      {{ $t("Products.loading") }}
      <span class="spinner-border-sm">
        <i class="fa-solid fa-spinner fa-spin"></i>
      </span>
    </div>

    <div class="reviews-loading-grid" v-if="loading && !reviews?.length">
      <article class="review-card" v-for="i in 3" :key="i">
        <Skeleton height=".8rem" width="50%" class="mb-3"></Skeleton>
        <Skeleton height=".8rem" width="35%" class="mb-4"></Skeleton>
        <Skeleton height=".8rem" width="100%" class="mb-2"></Skeleton>
        <Skeleton height=".8rem" width="85%"></Skeleton>
      </article>
    </div>

    <GlobalNoData
      :noData_text="$t('NoData.no_reviews')"
      v-if="!loading && !reviews?.length"
    />

    <section class="customer-comments" v-if="showComments">
      <div class="comments-heading">
        <h2>تعليقات العملاء</h2>
      </div>

      <div class="comments-layout">
        <aside class="comment-form-card">
          <h3>أضف تعليقك</h3>
          <p>شاركنا تجربتك مع خدماتنا</p>

          <label for="product-comment">تعليقك *</label>
          <textarea
            id="product-comment"
            placeholder="اكتب تعليقك وتجربتك مع خدماتنا..."
          ></textarea>

          <label class="comment-check">
            <input type="checkbox" checked />
            <span>أوافق على نشر تعليقي علناً</span>
          </label>

          <button type="button" class="comment-submit">إرسال التعليق</button>

          <div class="comment-secure">
            <i class="fas fa-lock"></i>
            <span>تعليقاتك آمنة ويتم مراجعتها قبل النشر</span>
          </div>
        </aside>
        <div class="comments-list">
          <article
            class="comment-card"
            v-for="(comment, index) in customerComments"
            :key="comment.id || index"
          >
            <div class="comment-meta">
              <time>{{ comment?.created_at }}</time>
              <div class="comment-user">
                <div class="comment-avatar" :class="`avatar-${index % 4}`">
                  {{ getReviewerInitial(comment?.user_name) }}
                </div>
                <div>
                  <h3>{{ comment?.user_name }}</h3>
                  <span>{{ comment?.user_type || "عميل" }}</span>
                </div>
              </div>
            </div>
            <p>{{ comment?.comment }}</p>
            <div class="comment-actions">
              <button type="button">
                مفيد <i class="far fa-thumbs-up"></i>
              </button>
              <button type="button">رد</button>
            </div>
          </article>

          <GlobalNoData
            additionalClasses="comments-empty-state"
            :noData_text="$t('NoData.no_reviews')"
            v-if="!customerComments.length"
          />

          <button
            type="button"
            class="comments-more"
            v-if="reviewsToDisplay.length > customerCommentsLimit"
          >
            عرض المزيد من التعليقات
          </button>
        </div>
      </div>
    </section>
  </section>
</template>

<script setup>
const props = defineProps({
  reviews: {
    type: Array,
    default: () => [],
  },
  label: {
    type: String,
    default: "",
  },
  header: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  showComments: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  allReviewsLoaded: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["load-more"]);

const currentPage = ref(0);
const wheelLocked = ref(false);
const visibleCount = 3;
const customerCommentsLimit = 4;

const hasApiReviews = computed(() => props.reviews.length > 0);
const reviewsToDisplay = computed(() => props.reviews);
const hasReviewSlider = computed(() => reviewsToDisplay.value.length > visibleCount);
const visibleReviews = computed(() => {
  if (!hasReviewSlider.value) {
    return reviewsToDisplay.value;
  }

  const start = currentPage.value;

  return reviewsToDisplay.value.slice(start, start + visibleCount);
});
const pageCount = computed(() => {
  if (!hasReviewSlider.value) return 1;

  return Math.max(1, reviewsToDisplay.value.length - visibleCount + 1);
});
const customerComments = computed(() =>
  reviewsToDisplay.value.slice(0, customerCommentsLimit),
);

const goToReviewPage = (page) => {
  currentPage.value = Math.min(Math.max(page, 0), pageCount.value - 1);
};

const handleReviewWheel = (event) => {
  if (!hasReviewSlider.value || wheelLocked.value) return;

  const delta =
    Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;

  if (Math.abs(delta) < 12) return;

  goToReviewPage(currentPage.value + (delta > 0 ? 1 : -1));
  wheelLocked.value = true;

  setTimeout(() => {
    wheelLocked.value = false;
  }, 360);
};

watch(reviewsToDisplay, () => {
  currentPage.value = 0;
});

const getReviewerName = (rate = {}) => {
  if (typeof rate === "string") {
    return rate;
  }

  return rate?.name || rate?.user_name || "";
};

const getReviewerInitial = (rate = {}) => {
  return (
    rate?.initial?.toString().trim().charAt(0) ||
    getReviewerName(rate)?.toString().trim().charAt(0) ||
    ""
  );
};

const normalizeRate = (rate) => {
  const value = Number(rate);
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 5);
};

const handleAvatarError = (event) => {
  event.target.style.display = "none";
};
</script>

<style lang="scss" scoped>
.reviews-showcase {
  padding: clamp(72px, 8vw, 118px) 0 clamp(64px, 8vw, 96px);
  background: #fff;
}

.reviews-heading {
  max-width: 680px;
  margin: 0 auto clamp(44px, 5vw, 64px);
  padding-inline: 16px;
  text-align: center;
}

.reviews-pill {
  min-height: 34px;
  margin-bottom: 14px;
  padding: 8px 20px;
  border-radius: 999px;
  background: #1685ff;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 800;
  box-shadow: 0 10px 20px rgba(22, 133, 255, 0.18);
}

.reviews-heading h2 {
  margin: 0 0 16px;
  color: #111827;
  font-size: clamp(34px, 4vw, 48px);
  font-weight: 900;
  line-height: 1.25;
}

.reviews-heading p {
  margin: 0;
  color: #72819a;
  font-size: 16px;
  line-height: 1.8;
}

.reviews-slider {
  width: min(1338px, calc(100% - 32px));
  margin: 0 auto;
  overflow: hidden;
}

.review-slide {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 426px));
  justify-content: center;
  gap: 28px;
  direction: rtl;
}

.review-card {
  min-width: 0;
  min-height: 292px;
  padding: 28px 28px 30px;
  border: 1px solid #dde6f1;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
}

.review-top {
  margin-bottom: 22px;
  display: flex;
  direction: ltr;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.quote-mark {
  color: #1685ff;
  font-size: 52px;
  font-weight: 900;
  line-height: 0.8;
}

.quote-mark img {
  width: 36px;
  height: auto;
}

.review-user {
  display: flex;
  direction: rtl;
  align-items: center;
  gap: 14px;
  min-width: 0;
  text-align: end;
}

.review-avatar {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  font-size: 22px;
  font-weight: 900;
}

.review-avatar-img {
  object-fit: cover;
}

.avatar-0 {
  background: #3f7df3;
}

.avatar-1 {
  background: #ff6842;
}

.avatar-2 {
  background: #27ba7d;
}

.avatar-3 {
  background: #7c3aed;
}

.review-user h3 {
  margin: 0 0 4px;
  color: #1f2937;
  font-size: 16px;
  font-weight: 900;
}

.review-user span {
  color: #9aa7b8;
  font-size: 12px;
  font-weight: 600;
}

.review-rating {
  margin-bottom: 18px;
}

.review-comment {
  min-height: 68px;
  margin: 0 0 22px;
  color: #64748b;
  font-size: 14px;
  line-height: 1.9;
  overflow-wrap: anywhere;
  white-space: pre-line;
  word-break: break-word;
}

.review-date {
  margin-top: auto;
  color: #b6c2d2;
  font-size: 12px;
  text-align: end;
}

.review-dots {
  margin-top: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.review-dots button {
  width: 9px;
  height: 9px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #d5dce7;
  transition:
    width 0.2s ease,
    background-color 0.2s ease;
}

.review-dots button.active {
  width: 26px;
  background: #1685ff;
}

.reviews-more {
  margin: 28px auto 0;
  padding: 10px 24px;
  border: 0;
  border-radius: 999px;
  background: #1685ff;
  color: #fff;
  display: flex;
  font-size: 14px;
  font-weight: 800;
}

.reviews-loading {
  padding: 28px 0;
  color: #64748b;
  text-align: center;
}

.reviews-loading-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.customer-comments {
  margin-top: 70px;
  padding: 0 0 24px;
}

.comments-heading {
  margin-bottom: 28px;
  text-align: start;
}

.comments-heading h2 {
  margin: 0;
  color: #1f2937;
  font-size: 28px;
  font-weight: 900;
}

.comments-layout {
  display: grid;
  grid-template-columns: minmax(280px, 0.75fr) minmax(0, 1.25fr);
  gap: 24px;
  align-items: start;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.comment-card,
.comment-form-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
}

.comment-card {
  padding: 18px 22px;
}

.comment-meta {
  margin-bottom: 14px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.comment-meta time {
  color: #9aa7b8;
  font-size: 12px;
  white-space: nowrap;
}

.comment-user {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: start;
}

.comment-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  font-size: 16px;
  font-weight: 900;
}

.comment-user h3 {
  margin: 0 0 3px;
  color: #1f2937;
  font-size: 14px;
  font-weight: 900;
}

.comment-user span {
  color: #9aa7b8;
  font-size: 12px;
}

.comment-card p {
  margin: 0 0 14px;
  color: #64748b;
  font-size: 13px;
  line-height: 1.9;
  text-align: start;
}

.comment-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.comment-actions button {
  padding: 0;
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
}

.comment-actions button:last-child {
  color: #1685ff;
}

.comments-more {
  width: 100%;
  min-height: 38px;
  border: 1px solid #1685ff;
  border-radius: 6px;
  background: #fff;
  color: #1685ff;
  font-size: 13px;
  font-weight: 900;
}

.comment-form-card {
  padding: 22px;
}

.comment-form-card h3 {
  margin: 0 0 6px;
  color: #1f2937;
  font-size: 18px;
  font-weight: 900;
  text-align: start;
}

.comment-form-card p {
  margin: 0 0 18px;
  color: #9aa7b8;
  font-size: 12px;
  text-align: start;
}

.comment-form-card label:not(.comment-check) {
  margin-bottom: 8px;
  color: #1f2937;
  display: block;
  font-size: 13px;
  font-weight: 800;
  text-align: start;
}

.comment-form-card textarea {
  width: 100%;
  min-height: 118px;
  padding: 14px;
  border: 1px solid #dbe3ef;
  border-radius: 6px;
  color: #1f2937;
  resize: vertical;
  text-align: end;
}

.comment-form-card textarea::placeholder {
  color: #b6c2d2;
}

.comment-check {
  margin: 14px 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  color: #64748b;
  font-size: 12px;
}

.comment-check input {
  width: 15px;
  height: 15px;
  accent-color: #1685ff;
}

.comment-submit {
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 6px;
  background: #1478ff;
  color: #fff;
  font-size: 14px;
  font-weight: 900;
}

.comment-secure {
  margin-top: 14px;
  color: #9aa7b8;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
}

.comments-empty-state {
  margin: 0;
}

@media (max-width: 991px) {
  .reviews-slider {
    width: min(720px, calc(100% - 24px));
  }

  .review-slide {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .reviews-loading-grid {
    grid-template-columns: 1fr;
  }

  .comments-layout {
    grid-template-columns: 1fr;
  }

  .comment-form-card {
    order: -1;
  }
}

@media (max-width: 575px) {
  .reviews-showcase {
    padding: 48px 0 52px;
  }

  .reviews-heading h2 {
    font-size: 26px;
  }

  .review-slide {
    grid-template-columns: 1fr;
  }

  .review-card {
    min-height: auto;
    padding: 24px 20px;
  }

  .review-comment {
    min-height: auto;
  }
}
</style>

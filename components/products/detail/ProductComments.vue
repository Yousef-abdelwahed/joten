<template>
  <section class="product-comments">
    <div class="product-comments__heading">
      <h2>{{ labels.title }}</h2>
    </div>

    <div class="product-comments__layout">
      <aside class="product-comments__form-card">
        <h3>{{ labels.formTitle }}</h3>
        <p>{{ labels.formSubtitle }}</p>

        <form @submit.prevent="submitComment">
          <label class="product-comments__label" for="product-comment">
            {{ labels.commentLabel }}
          </label>
          <textarea
            id="product-comment"
            v-model.trim="commentText"
            :placeholder="labels.commentPlaceholder"
            :disabled="submitting"
            rows="6"
          ></textarea>

          <label class="product-comments__check">
            <input
              v-model="publishingPublicly"
              type="checkbox"
              :true-value="1"
              :false-value="0"
              :disabled="submitting"
            />
            <span>{{ labels.publishPublicly }}</span>
          </label>

          <button
            class="product-comments__submit"
            type="submit"
            :disabled="submitting"
          >
            <i v-if="submitting" class="fa-solid fa-spinner fa-spin"></i>
            <span>{{ labels.send }}</span>
          </button>

          <div class="product-comments__secure">
            <i class="fas fa-lock"></i>
            <span>{{ labels.secure }}</span>
          </div>
        </form>
      </aside>

      <div class="product-comments__list">
        <article
          v-for="(comment, index) in visibleComments"
          :key="comment.id || index"
          class="product-comments__card"
        >
          <div class="product-comments__meta">
            <div class="product-comments__user">
              <img
                v-if="comment.avatar"
                :src="comment.avatar"
                :alt="comment.name || labels.customer"
                width="50"
                height="50"
                loading="lazy"
                @error="handleAvatarError"
                class="product-comments__avatar"
              />
              <span v-else class="product-comments__initial">
                {{ getInitial(comment.name) }}
              </span>
              <div>
                <h3>{{ comment.name || labels.customer }}</h3>
              </div>
            </div>
            <time>{{ comment.created_at }}</time>
          </div>

          <p
            class="product-comments__body"
            :class="{
              'product-comments__body--compact': isLongComment(comment.comment),
            }"
          >
            {{ comment.comment }}
          </p>

          <div class="product-comments__actions">
            <button type="button" @click="toggleReply(comment.id)">
              {{ labels.reply }}
            </button>
          </div>

          <form
            v-if="replyingTo === comment.id"
            class="product-comments__reply-form"
            @submit.prevent="submitReply(comment)"
          >
            <textarea
              v-model.trim="replyDrafts[comment.id]"
              :placeholder="labels.replyPlaceholder"
              :disabled="replySubmitting[comment.id]"
              rows="3"
            ></textarea>
            <div class="product-comments__reply-actions">
              <button
                type="button"
                class="product-comments__cancel"
                :disabled="replySubmitting[comment.id]"
                @click="cancelReply(comment.id)"
              >
                {{ labels.cancel }}
              </button>
              <button
                type="submit"
                class="product-comments__reply-submit"
                :disabled="replySubmitting[comment.id]"
              >
                <i
                  v-if="replySubmitting[comment.id]"
                  class="fa-solid fa-spinner fa-spin"
                ></i>
                <span>{{ labels.sendReply }}</span>
              </button>
            </div>
          </form>

          <div v-if="comment.replies?.length" class="product-comments__replies">
            <article
              v-for="reply in comment.replies"
              :key="reply.id"
              class="product-comments__reply"
            >
              <div class="product-comments__meta">
                <div class="product-comments__user">
                  <img
                    v-if="reply.avatar"
                    :src="reply.avatar"
                    :alt="reply.name || labels.customer"
                    width="42"
                    height="42"
                    loading="lazy"
                    @error="handleAvatarError"
                  />
                  <span v-else class="product-comments__initial small">
                    {{ getInitial(reply.name) }}
                  </span>
                  <div>
                    <h3>{{ reply.name || labels.customer }}</h3>
                    <span>{{ labels.reply }}</span>
                  </div>
                </div>
                <time>{{ reply.created_at }}</time>
              </div>
              <p
                class="product-comments__body"
                :class="{
                  'product-comments__body--compact': isLongComment(
                    reply.comment,
                  ),
                }"
              >
                {{ reply.comment }}
              </p>
            </article>
          </div>
        </article>

        <div v-if="!normalizedComments.length" class="product-comments__empty">
          {{ labels.empty }}
        </div>

        <button
          v-if="hasMoreComments"
          type="button"
          class="product-comments__more"
          @click="visibleCount += commentsStep"
        >
          {{ labels.showMore }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { storeToRefs } from "pinia";

const props = defineProps({
  comments: {
    type: Array,
    default: () => [],
  },
  productId: {
    type: [String, Number],
    required: true,
  },
});

const emit = defineEmits(["submitted"]);

const axios = useApi();
const { t, locale } = useI18n({ useScope: "global" });
const { successToast, errorToast } = toastMsg();
const { openAuthDialog } = useAuthDialog();
const { isLoggedIn } = storeToRefs(useAuthStore());

const commentText = ref("");
const publishingPublicly = ref(1);
const submitting = ref(false);
const replyingTo = ref(null);
const replyDrafts = reactive({});
const replySubmitting = reactive({});
const commentsStep = 4;
const visibleCount = ref(commentsStep);

const labels = computed(() => {
  if (locale.value === "en") {
    return {
      title: "Customer Comments",
      formTitle: "Add your comment",
      formSubtitle: "Share your experience with our services",
      commentLabel: "Your comment *",
      commentPlaceholder:
        "Write your comment and experience with our services...",
      publishPublicly: "I agree to publish my comment publicly",
      send: "Send Comment",
      secure: "Your comments are safe and reviewed before publishing",
      customer: "Customer",
      reply: "Reply",
      replyPlaceholder: "Write your reply...",
      cancel: "Cancel",
      sendReply: "Send Reply",
      empty: "No comments yet",
      showMore: "Show more comments",
      authRequired: t("validation.requiresAuth"),
      required: "Please write a comment first",
    };
  }

  return {
    title: "تعليقات العملاء",
    formTitle: "أضف تعليقك",
    formSubtitle: "شاركنا تجربتك مع خدماتنا",
    commentLabel: "تعليقك *",
    commentPlaceholder: "اكتب تعليقك وتجربتك مع خدماتنا...",
    publishPublicly: "أوافق على نشر تعليقي علناً",
    send: "إرسال التعليق",
    secure: "تعليقاتك آمنة ويتم مراجعتها قبل النشر",
    customer: "عميل",
    reply: "رد",
    replyPlaceholder: "اكتب ردك...",
    cancel: "إلغاء",
    sendReply: "إرسال الرد",
    empty: "لا توجد تعليقات حالياً",
    showMore: "عرض المزيد من التعليقات",
    authRequired: t("validation.requiresAuth"),
    required: "برجاء كتابة التعليق أولاً",
  };
});

const config = computed(() => ({
  headers: {
    Authorization: `Bearer ${useCookie("token").value}`,
    lang: locale.value,
  },
}));

const normalizedComments = computed(() =>
  Array.isArray(props.comments) ? props.comments : [],
);

const visibleComments = computed(() =>
  normalizedComments.value.slice(0, visibleCount.value),
);

const hasMoreComments = computed(
  () => normalizedComments.value.length > visibleCount.value,
);

watch(
  () => props.comments,
  () => {
    visibleCount.value = commentsStep;
  },
);

const requireAuth = () => {
  if (isLoggedIn.value) return true;

  errorToast(labels.value.authRequired);
  openAuthDialog("login");
  return false;
};

const getInitial = (name) => (name || labels.value.customer).trim().charAt(0);

const isLongComment = (comment) => {
  const text = `${comment || ""}`.trim();
  return text.length > 180 || /\S{45,}/.test(text);
};

const handleAvatarError = (event) => {
  event.target.style.display = "none";
};

const submitComment = async () => {
  if (!requireAuth()) return;
  if (!commentText.value) {
    errorToast(labels.value.required);
    return;
  }

  const fd = new FormData();
  fd.append("comment", commentText.value);
  fd.append("publishing_publicly", publishingPublicly.value ? "1" : "0");

  submitting.value = true;
  try {
    const res = await axios.post(
      `comment-product/${props.productId}`,
      fd,
      config.value,
    );

    successToast(res.data?.msg || labels.value.send);
    commentText.value = "";
    publishingPublicly.value = 1;
    emit("submitted");
  } catch (error) {
    errorToast(
      error?.response?.data?.msg || error?.message || labels.value.required,
    );
  } finally {
    submitting.value = false;
  }
};

const toggleReply = (commentId) => {
  if (!requireAuth()) return;
  replyingTo.value = replyingTo.value === commentId ? null : commentId;
};

const cancelReply = (commentId) => {
  replyingTo.value = null;
  replyDrafts[commentId] = "";
};

const submitReply = async (comment) => {
  if (!requireAuth()) return;

  const commentId = comment.id;
  const replyText = (replyDrafts[commentId] || "").trim();
  if (!replyText) {
    errorToast(labels.value.required);
    return;
  }

  const fd = new FormData();
  fd.append("comment", replyText);

  replySubmitting[commentId] = true;
  try {
    const res = await axios.post(
      `reply-comment/${commentId}`,
      fd,
      config.value,
    );

    successToast(res.data?.msg || labels.value.sendReply);
    replyDrafts[commentId] = "";
    replyingTo.value = null;
    emit("submitted");
  } catch (error) {
    errorToast(
      error?.response?.data?.msg || error?.message || labels.value.required,
    );
  } finally {
    replySubmitting[commentId] = false;
  }
};
</script>

<style scoped lang="scss">
.product-comments__avatar,
.product-comments__user img {
  background-color: #1a2347;
  border-radius: 50%;
  padding: 10px;
  width: 50px;
  height: 50px;
  object-fit: contain;
  object-position: center;
  display: flex;
}
.product-comments {
  max-width: 100%;
  overflow: hidden;
  padding: 50px 0 30px;

  &__heading {
    margin-bottom: 30px;
    text-align: center;

    h2 {
      color: #10182f;
      font-size: 32px;
      font-weight: 800;
      line-height: 1.35;
      margin: 0;
    }
  }

  &__layout {
    display: grid;
    grid-template-columns: minmax(300px, 420px) minmax(0, 1fr);
    gap: 28px;
    align-items: start;
    max-width: 100%;
    min-width: 0;
  }

  &__form-card,
  &__card,
  &__empty {
    background: #fff;
    border: 1px solid #dfe5ef;
    border-radius: 14px;
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
  }

  &__form-card {
    min-width: 0;
    padding: 24px;

    h3 {
      color: #10182f;
      font-size: 22px;
      font-weight: 800;
      margin-bottom: 8px;
    }

    p {
      color: #7d8797;
      font-size: 15px;
      margin-bottom: 18px;
    }

    textarea {
      border: 1px solid #ccd4e1;
      border-radius: 8px;
      color: #10182f;
      display: block;
      font-size: 15px;
      min-height: 135px;
      padding: 14px;
      resize: vertical;
      width: 100%;
      overflow-wrap: anywhere;
      word-break: break-word;

      &:focus {
        border-color: #1f7cff;
        box-shadow: 0 0 0 3px rgba(31, 124, 255, 0.12);
        outline: none;
      }
    }
  }

  &__label {
    color: #10182f;
    display: block;
    font-size: 15px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  &__check {
    align-items: center;
    color: #667085;
    cursor: pointer;
    display: flex;
    gap: 10px;
    margin: 16px 0;
    min-width: 0;

    input {
      accent-color: #1f7cff;
      height: 18px;
      width: 18px;
      flex: 0 0 auto;
    }

    span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
  }

  &__submit,
  &__reply-submit,
  &__more {
    align-items: center;
    border: 0;
    border-radius: 8px;
    display: inline-flex;
    font-weight: 800;
    gap: 8px;
    justify-content: center;
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.65;
    }

    &:not(:disabled):hover {
      transform: translateY(-1px);
    }
  }

  &__submit {
    background: #1f7cff;
    color: #fff;
    min-height: 54px;
    width: 100%;
  }

  &__secure {
    align-items: center;
    color: #8792a2;
    display: flex;
    font-size: 13px;
    gap: 8px;
    justify-content: center;
    margin-top: 18px;
    overflow-wrap: anywhere;
    text-align: center;
  }

  &__list {
    display: grid;
    gap: 18px;
    max-height: min(760px, 82vh);
    min-width: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding-inline-end: 8px;
    scrollbar-color: #c4cedd transparent;
    scrollbar-width: thin;
  }

  &__card {
    min-width: 0;
    overflow: hidden;
    padding: 22px;
  }

  &__meta {
    align-items: flex-start;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 18px;
    min-width: 0;

    time {
      color: #667085;
      font-size: 13px;
      white-space: nowrap;
    }
  }

  &__user {
    align-items: center;
    display: flex;
    gap: 12px;
    min-width: 0;

    img,
    .product-comments__initial {
      border-radius: 50%;
      flex: 0 0 auto;
      height: 50px;
      object-fit: contain;
      width: 50px;
    }

    h3 {
      color: #10182f;
      font-size: 17px;
      font-weight: 800;
      line-height: 1.3;
      margin: 0 0 2px;
      max-width: 100%;
      overflow-wrap: anywhere;
    }

    span {
      color: #8792a2;
      font-size: 13px;
    }
  }

  &__initial {
    align-items: center;
    background: #1f7cff;
    color: #fff;
    display: inline-flex;
    font-size: 20px;
    font-weight: 800;
    justify-content: center;

    &.small {
      font-size: 17px;
      height: 42px;
      width: 42px;
    }
  }

  &__body {
    color: #4b5565;
    font-size: 15px;
    line-height: 1.9;
    margin: 0 0 14px;
    max-width: 100%;
    overflow-wrap: anywhere;
    white-space: pre-line;
    word-break: break-word;

    &--compact {
      font-size: 13px;
      letter-spacing: 0;
      line-height: 1.55;
    }
  }

  &__actions {
    display: flex;
    gap: 12px;

    button {
      background: transparent;
      border: 0;
      color: #1f7cff;
      font-size: 14px;
      font-weight: 700;
      padding: 0;
    }
  }

  &__reply-form {
    margin-top: 16px;

    textarea {
      border: 1px solid #d6dce8;
      border-radius: 8px;
      min-height: 88px;
      padding: 12px;
      resize: vertical;
      width: 100%;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
  }

  &__reply-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 10px;
  }

  &__cancel,
  &__reply-submit {
    min-height: 40px;
    padding: 0 18px;
  }

  &__cancel {
    background: #eef2f7;
    border: 0;
    border-radius: 8px;
    color: #4b5565;
    font-weight: 700;
  }

  &__reply-submit {
    background: #1f7cff;
    color: #fff;
  }

  &__replies {
    border-inline-start: 3px solid #e8eef7;
    display: grid;
    gap: 12px;
    margin-top: 18px;
    padding-inline-start: 18px;
  }

  &__reply {
    background: #f8fafc;
    border-radius: 12px;
    min-width: 0;
    overflow: hidden;
    padding: 16px;
  }

  &__empty {
    color: #667085;
    padding: 34px 20px;
    text-align: center;
  }

  &__more {
    background: #fff;
    border: 1px solid #1f7cff;
    color: #1f7cff;
    min-height: 46px;
    width: 100%;
  }
}

@media (max-width: 1199px) {
  .product-comments {
    &__layout {
      grid-template-columns: 1fr;
    }

    &__form-card {
      order: -1;
    }

    &__list {
      max-height: none;
      overflow: visible;
      padding-inline-end: 0;
    }
  }
}

@media (max-width: 575px) {
  .product-comments {
    padding-top: 36px;

    &__heading h2 {
      font-size: 26px;
    }

    &__form-card,
    &__card {
      padding: 18px;
    }

    &__meta {
      align-items: flex-start;
      flex-direction: column-reverse;
      gap: 10px;
    }

    &__reply-actions {
      flex-direction: column-reverse;
    }

    &__cancel,
    &__reply-submit {
      width: 100%;
    }
  }
}
</style>

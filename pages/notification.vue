<template>
  <div class="custom-height">
    <div class="container">
      <GlobalBreadcrumb :items="breadcrumbItems" />
      <div class="layout-form custom-width edit-profile">

        <div class="header-form">
          <button class="form-icon" @click="$router.back()">
            <font-awesome-icon :icon="['fas', 'arrow-right']" class="icon" />
          </button>
          <h3 class="main-title md fw-700 mb-0">{{ $t("Global.notifications") }}</h3>
        </div>

        <div class="edit-profile-form">
          <transition-group name="fade" v-if="!loading">
            <div v-for="(result, index) in notifications" :key="result.index">
              <div class="layout-form sm position-relative" v-if="notifications.length">
                <div class="notificatin-card pointer" @click="goToNotification(result)">
                  <div class="d-flex">
                    <div class="text text-start">
                      <h1 class="main-title normal wrap_text">
                        {{ result.body }}
                      </h1>
                      <div class="d-flex align-items-center gap-2">
                        <i class="far fa-clock main-disc"></i>
                        <div>
                          <span class="main-disc sm"
                            >{{ $t("order.since") }} :
                            {{ result.created_at }}</span
                          >
                          &nbsp;
                        </div>
                      </div>
                    </div>
                  </div>
                  <button class="delete-btn" @click="removenotifation(result.id, index)">
                      <img src="@/assets/images/wrong.svg" alt="">
                    <span
                      class="spinner-border spinner-border-sm m-0"
                      v-if="deleteLoading"
                      role="status"
                      aria-hidden="true"
                    ></span>
                  </button>
                </div>
              </div>
            </div>
  
            <div v-if="!notifications.length">
              {{ $t("Global.no_notifications") }}
            </div>
          </transition-group>
  
          <div v-if="loading">
            <div class="notification-items">
              <div class="not-item d-flex" v-for="i in 5" :key="i">
                <div class="right">
                  <Skeleton shape="circle" size="4rem"></Skeleton>
                  <div class="not_body">
                    <div class="time mb-3">
                      <Skeleton height=".6rem" width="4rem"></Skeleton>
                    </div>
                    <Skeleton height=".6rem" width="14rem"></Skeleton>
                  </div>
                </div>
                <Skeleton height="1.2rem" width=".8rem"></Skeleton>
              </div>
            </div>
          </div>
  
          <GlobalLoadMore
            :shown="notifications.length"
            :total="totalPage || 0"
            :loading="loadingMore"
            @load-more="loadMore"
          />
        </div>


      </div>
    </div>
  </div>
</template>

<script setup>

import { useRouter } from 'vue-router';
const router = useRouter();

const { usePageBreadcrumb } = useBreadcrumb();
const breadcrumbItems = usePageBreadcrumb(() => [
  { labelKey: 'MyAcount.notifications' },
]);

// success response
const { response } = responseApi();

// Axios
const axios = useApi();

// toast
const { successToast, errorToast } = toastMsg();

// pinia store
import { useAuthStore } from "~/stores/auth";

/******************* Data *******************/

// Store
const store = useAuthStore();
const { token } = storeToRefs(store);

// loading
const loading = ref(true);
const loadingMore = ref(false);

// delete loading
const deleteLoading = ref(false);

// notifications
const notifications = ref([]);
// Paginator
const currentPage = ref(1);
const pageLimit = ref();
const totalPage = ref(0);

// config
import { useI18n } from 'vue-i18n';
const { t } = useI18n({ useScope: 'global' });

const { locale } = useI18n();
// config
const config = computed(() => {
  return {
    headers: {
      Authorization: `Bearer ${useCookie("token").value}`,
      lang: locale.value,
    },
  };
});

/************************ Methods ************************/

// Get notifications
const getNotifications = async ({ append = false } = {}) => {
    if (append) loadingMore.value = true;
    else loading.value = true;

    await axios.get(`notifications?page=${currentPage.value}`, config.value).then(res => {
        if (response(res) == "success") {
            const items = res.data.data.notifications.data || [];
            notifications.value = append
              ? [...notifications.value, ...items]
              : items;
            totalPage.value = res.data.data.notifications.pagination.total_items;
            pageLimit.value = res.data.data.notifications.pagination.per_page;
        }
        loading.value = false;
        loadingMore.value = false;
    }).catch(err => {
        console.error(err);
        loading.value = false;
        loadingMore.value = false;
    });
}

const loadMore = () => {
  if (loadingMore.value || notifications.value.length >= totalPage.value) return;
  currentPage.value += 1;
  getNotifications({ append: true });
};

// Remove Single Notification
const removenotifation = async (id, index) => {
  loading.value = true;
  await axios
    .delete(`delete-notification/${id}`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        getNotifications();
        notifications.value.splice(index, 1);
        successToast(res.data.msg);
      } else {
        errorToast(res.data.msg);
      }
      loading.value = false;
    })
    .catch((err) => {
      console.error(err);
    });
};

 // Delete All Notifications

const deleteAll = async () => {
  loading.value = true;
  await axios
    .delete(`delete-notifications`, config.value)
    .then((res) => {
      if (response(res) == "success") {
        notifications.value = [];
        successToast(res.data.msg);
      } else {
        errorToast(res.data.msg);
      }
      loading.value = false;
    })
    .catch((err) => {
      console.error(err);
    });
};

// start to Route with click each notification

const goToNotification = ({ route_type, data }) => {
  
  if (data.route_type.includes('complaint') && data.item_id) {
    return router.push(`/complaints/${data.item_id}`)
  }

  if (data.route_type.includes('service')) {
    return router.push(`/my-orders/service-requests/${data.item_id}`)
  }

  if (data.route_type.includes('order')) {
    return router.push(`/my-orders/normal-orders/${data.item_id}`)
  }

  if (type.includes('add_fav')) {
    return router.push(`/favourites/products`)
  }

  if (type.includes('add_color_fav')) {
    return router.push(`/favourites/colors`)
  }
}

/******************* Mounted *******************/
onMounted(async () => {
  await getNotifications();
});

/******************* Required Auth *******************/
definePageMeta({
  middleware: "auth",
  name: "Global.notifications",
});

</script>

<style lang="scss">
.wrap_text {
  word-break: break-word;
}
.delete-btn {
  background-color: transparent;
  position: absolute;
    left: -10px;
    top: -10px;
}
.main-disc {
  &.sm {
    font-size: 13px;
    font-weight: 400;
  }
}
.faq-section h3 {
  font-size: 1.5rem;
}

.btn-back {
  padding: 6px 8px;
  border-radius: 50px;
  background: rgba(135, 206, 235, 0.08);
  color: rgba(135, 206, 235, 1);
  font-size: 1.2rem;
  transition: all 0.3s ease-in-out;
}

.border-bottom-section{
  border-bottom: .5px solid rgba(0, 0, 0, 0.16);
}

.notificatin-card {
  display: flex;
  flex-grow: 1;
  justify-content: space-between;
  .notificatin-img {
    width: 65px;
    height: 45px;
    object-fit: cover;
    margin-inline-end: 15px;
    border-radius: 3px;
  }

  .trash-icon {
    font-size: 17px;
    color: #ec2f2f;
    cursor: pointer;
  }
}
.custom-height {
  min-height: 310px;
  @media (max-width: 1024px) {
    min-height: 100%;
  }
}

.not-item {
  justify-content: space-between;
  padding: 10px 15px;
  border-radius: 10px;
  border: 1px solid rgba($color: #dcdcdc, $alpha: 0.56);
  margin-bottom: 15px;

  .right {
    display: flex;
    align-items: center;
    gap: 15px;

    .logo {
      max-width: 80px;
      flex-shrink: 0;
    }

    .not_body {
      .time {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        color: green;

        i {
          animation: bell-animation 4s infinite ease-in-out;
        }
      }
    }
  }

  &:last-child {
    margin-bottom: 0;
  }
}
</style>

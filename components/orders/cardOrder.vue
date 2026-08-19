<template>
    <div>
        <div class="row">
            <div class="col-12 mb-4" v-for="order in orders" :key="order.id">
                
                <div class="order-box">
                    <div class="info">
                        <div class="head-title">
                            <h3 class="main-title mb-0"><span>{{ $t('Global.order_number') }}</span> : <span>{{ order.order_num }}</span></h3>
                            <NuxtLink :to="`/my-orders/normal-orders/${order.id}`" class="showDetails">{{ $t('order.showDetails') }}</NuxtLink>
                        </div>
                    </div>
                    <div class="info">
                        <div class="head-title">
                            <h3 class="main-title mb-0"><span>{{ $t('Global.order_status') }}</span> : </h3>
                            <span class="hint">{{ order.status_text }}</span>
                        </div>
                    </div>
                    <div class="info" v-if="order.final_total">
                        <div class="head-title">
                            <h3 class="main-title mb-0"><span>{{ $t('Global.order_price') }}</span> : </h3>
                            <span class="hint">{{ order.final_total }} {{ order.currency }}</span>
                        </div>
                    </div>
                    <div class="info">
                        <div class="head-title">
                            <h3 class="main-title mb-0"><span>{{ $t('Global.order_date') }}</span> : </h3>
                            <span class="hint">{{ order.created_at || order.date }}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps(['orders'])

// export default {

//     props: {
//         orders: Array,
//     },

// }
import { useRoute } from 'vue-router';
    const route = useRoute();
    const router = useRouter();

const goToOrderDetails = (id) => {
    router.push({
        path: `/my-orders/normal-orders/${id}`,
    });
}
</script>

<style lang="scss" scoped>
.order-box {
    flex-direction: column;
    padding: 5px 15px;
    box-shadow: 0px 0px 4px 0px rgba(128, 128, 128, 20%);
    border-radius: 10px;
    display: flex;
    transition: transform .3s ease-out;

    &:hover {
        transform: translatey(-10px) scale(1.02);
    }

    @media (max-width: 768px) {
        flex-direction: column;
    }

    .order-img {
        width: 125px;
        height: 128px;
        object-fit: cover;
        border-radius: 10px;
        margin-inline-end: 20px;

        @media (max-width: 768px) {
            margin-inline-end: 0;
            width: 100%;
            margin: 0 auto 20px;
        }
    }

    .info {
        width: 100%;
        text-align: start;

        .head-title {
            display: flex;
            justify-content: space-between;

            .hint {
                color: rgba(0,0,0,.5);
                
                font-size: 16px;
                font-style: normal;
                font-weight: 500;
                line-height: normal;
            }
        }

        .order-status {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 15px;
            margin-top: 20px;
            border-top: 1px solid #dddddd;

            @media (max-width: 350px) {
                flex-wrap: wrap;
                gap: 10px;
            }

            .status {
                display: flex;
                align-items: center;
                gap: 7px;
                color: #989898;
                font-size: 14px;

                .hint-status {
                    color: var(--main);
                }

                @media (max-width: 1024px) {
                    font-size: 13px;
                }
            }

            .order-link {
                color: #000;
                font-size: 14px;
                display: flex;
                align-items: center;
                gap: 8px;

                @media (max-width: 1024px) {
                    font-size: 12px;
                }

                i {
                    font-size: 13px;
                    color: var(--main);
                }
            }
        }
    }

    .main-title {
        @media (max-width: 768px) {
            font-size: 14px;
        }
    }
}
.main-title{
    color: rgba($color: #000000, $alpha: .6);
    
    font-size: 16px;
    font-style: normal;
    font-weight: 500;
    line-height: normal;
}
.showDetails {
    color: var(--Color-Style-Primary, #222D5A);
    
    font-size: 16px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
</style>

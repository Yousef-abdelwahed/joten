<template>
    <div>
        <!-- start to make card Add to cart -->
        <div v-if="!cartLoading">
            <div class="cart-item CartLayout" v-for="cart in carts" :key="cart.id">
                <div class="cartImg-section">
                    <img :src="cart.image" @error="handleImageError($event)" :alt="cart.name || $t('Products.add_to_cart')" class="cart-img" loading="lazy">
                </div>
                <div class="cart-info">
                    <div class="top-title">
                        <h3 class="main-title bold normal mb-0">{{ cart.name }}</h3>
                        <span class="main-cl priceProduct"> {{ cart.total_products || cart.final_total }}  {{ totalPrice.currency }}</span>
                    </div>
                    <h5 class="desc" v-if="cart?.color">
                        <span class="hint">{{ $t('Products.color') }} :</span>
                        {{ cart.color }}
                    </h5>
                    <div class="cart-foot">
                        <p class="desc" v-if="cart.size">
                            <span class="hint">{{ $t('Products.size') }} :</span>
                            {{ cart.size }}
                        </p>
                        <p class="desc" v-if="cart?.type == 'simple'">
                            <span class="hint">{{ $t('common.standard') }} :</span>
                            {{ cart.standard }}
                        </p>
                        <div class="counter-section">
                            <button class="remove-btn" @click="removeCart(cart)" v-if="cartTool">
                                <img src="@/assets/images/trash.svg" v-if="!loading[cart.id]" :alt="$t('Products.deleteModel') || 'Remove'" class="trash" :loading="lazy">
                                <span class="spinner-border-sm m-0" v-if="loading[cart.id]">
                                    <i class="fa-solid fa-spinner fa-spin fz-16 main-cl"></i>
                                </span>
                            </button>
                            <div class="update-btn overflow-hidden">
                                <button class="update-cart" :class="{'active': cart.isActive}" @click="updateCart(cart)">
                                    <span v-if="!loadingUpdate[cart.id]">{{ $t('Products.update') }}</span>
                                    <span class="spinner-border-sm d-flex m-0" v-if="loadingUpdate[cart.id]">
                                        <i class="fa-solid fa-spinner fa-spin fz-16"></i>
                                    </span>
                                </button>
                            </div>
                            <button class="plus-btn" @click="updateCounter(cart, 'plus')"><i class="fas fa-plus plus" v-if="cartTool"></i></button>
                            <span class="counter">{{ cart.cart_quantity }}</span>
                            <button class="minus-btn" @click="updateCounter(cart, 'minus')"><i class="fas fa-minus minus" v-if="cartTool"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- start to make card skeleton -->
        <div v-if="cartLoading">
            <div class="cart-item CartLayout align-items-center cart-item-skeleton" v-for="i in 2" :key="i">
                <div class="cart-img-skeleton cartImg-section">
                    <Skeleton class="rounded-2 cart-img"></Skeleton>
                </div>
                <div class="cart-info">
                    <div class="top-title">
                        <Skeleton height="14px" width="160px"></Skeleton>
                        <Skeleton height="16px" width="64px"></Skeleton>
                    </div>
                    <Skeleton height="12px" width="110px" class="mb-2"></Skeleton>
                    <Skeleton height="12px" width="130px" class="mb-2"></Skeleton>
                    <div class="cart-foot">
                        <div class="counter-section gap-2">
                            <Skeleton height="18px" width="18px" class="counter-skeleton rounded-2"></Skeleton>
                            <Skeleton height="14px" width="20px"></Skeleton>
                            <Skeleton height="18px" width="18px" class="counter-skeleton rounded-2"></Skeleton>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- if no product found -->
        <GlobalNoData v-if="!carts?.length && !cartLoading && hasLoadedOnce" :noData_text="$t('NoData.no_products')"  :propTitle="propTitle" />
        
    </div>
</template>


<script setup>

    // props
    const props = defineProps(['carts', 'cartLoading', "cartTool", "propTitle", "rateOrder", "cancelOrderChecked", "isRated",'totalPrice', 'hasLoadedOnce']);

    // Store
    const store = useAuthStore();

    const { token, cartVal } = storeToRefs(store);

    /******************* composables *******************/

    const { response } = responseApi();

    const axios = useApi();
    import { useI18n } from 'vue-i18n';
    const { t } = useI18n({ useScope: 'global' });
    const { locale } = useI18n();

    const tokenCookie = useCookie("token");
    const { getGuestId } = useGuestUser();

    // config
    const config = computed(() => {
        const headers = {
            lang: locale.value,
        };
        if (tokenCookie.value) {
            headers.Authorization = `Bearer ${tokenCookie.value}`;
        }
        return { headers };
    });

    // toast
    const { successToast, errorToast } = toastMsg();

    // loading
    const loading = ref({});

    const loadingUpdate = ref({});

    // emit
    const emit = defineEmits(['UpdateCart','removeCart']);

    const defaultImage = "/images/defaultCategory.png";

    function handleImageError(event) {
    event.target.src = defaultImage;
    }
    /******************* Methods *******************/

    // plus and minus method for counter with param (pluss, minus) 
    const updateCounter = (cart, type) => {
        if (type === 'plus') {
            if (cart.cart_quantity < cart.quantity) {
                cart.cart_quantity++;
                cart.total_products = parseFloat((cart.cart_quantity * cart.price).toFixed(2));
                cart.isActive = true;
            } else {
                errorToast(t('products.maximum_count_reached'));
            }
        } else if (type === 'minus' && cart.cart_quantity > 1) {
            cart.cart_quantity--;
            cart.total_products = parseFloat((cart.cart_quantity * cart.price).toFixed(2));
            cart.isActive = true;
        } else if (cart.cart_quantity == 1) {
            cart.isActive = false;
        }
    };

    // update cart
    import { useRoute } from 'vue-router';
    const route = useRoute();
    const router = useRouter();
    const updateCart = async (cart) => {
        loadingUpdate.value[cart.id] = true;
        const fd = new FormData();
        fd.append('quantity', cart.cart_quantity);

        let url = `change-cart-quantity/${cart.id}?_method=patch`;
        if (!tokenCookie.value) {
            const guestId = await getGuestId();
            appendGuestIdToFormData(fd, guestId);
            url = withGuestIdQuery(url, guestId);
        }

        try {
            const res = await axios.post(url, fd, config.value);
            if (response(res) == "success") {
                successToast(res.data.msg);
                cart.isActive = false;
                emit('UpdateCart');
            } else {
                errorToast(res.data.msg);
            }
        } catch (err) {
            console.error(err);
        } finally {
            loadingUpdate.value[cart.id] = false;
        }
    }

    // remove cart
    const removeCart = async (cart) => {
        loading.value[cart.id] = true;
        let url = `delete-cart-product/${cart.id}`;
        if (!tokenCookie.value) {
            const guestId = await getGuestId();
            url = withGuestIdQuery(url, guestId);
        }

        try {
            const res = await axios.delete(url, config.value);
            if (response(res) == "success") {
                successToast(res.data.msg);
                const index = props.carts.indexOf(cart);
                if (index > -1) {
                    props.carts.splice(index, 1);
                }
                cartVal.value -= 1;
                emit('removeCart');
            } else {
                errorToast(res.data.msg);
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading.value[cart.id] = false;
        }
    };

</script>

<style lang="scss" scoped>
    .cart-item {
        display: flex;
        align-items: center;
        gap: 16px;
        width: 100%;
        min-height: 110px;
        padding: 14px 18px;
        margin-bottom: 16px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: #fff;
        box-shadow: none;
    }

    .cartImg-section {
        flex: 0 0 86px;
        width: 86px;
        height: 86px;
        padding: 6px;
        margin-inline-end: 0;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: #fff;
        overflow: hidden;
    }

    .cart-info {
        flex: 1;
        min-width: 0;
        text-align: start;
    }

    .top-title {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 6px;
    }

    .top-title .main-title {
        color: #111827;
        font-size: 15px;
        font-weight: 700;
        line-height: 1.45;
    }

    .desc {
        margin-bottom: 4px;
        color: #6b7280;
        font-size: 13px;
        line-height: 1.45;
    }

    .hint {
        color: #6b7280;
        font-weight: 500;
    }

    .cart-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 8px;
    }

    .counter-section {
        display: inline-flex;
        align-items: center;
        gap: 10px;
    }

    .plus-btn, .minus-btn {
        width: 20px;
        height: 20px;
        border-radius: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--main);
        color: #fff;
        cursor: pointer;
        font-size: 11px;
    }

    .plus-btn {
        font-size: 12px;
    }

    .counter {
        min-width: 18px;
        color: #111827;
        font-size: 14px;
        font-weight: 700;
        text-align: center;
    }

    .remove-btn {
        width: 22px;
        height: 22px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #9ca3af;
        background: transparent;
    }

    .remove-btn .trash {
        width: 16px;
        height: 16px;
        opacity: 0.55;
    }

    .update-btn {
        min-width: 0;
    }

    .update-cart {
        width: 0;
        height: 20px;
        padding: 0;
        border-radius: 4px;
        background: #222D5A;
        color: #fff;
        font-size: 12px;
        opacity: 0;
        pointer-events: none;
        transition: 0.2s ease;
    }

    .update-cart.active {
        width: 64px;
        padding: 0 8px;
        opacity: 1;
        pointer-events: auto;
    }

    .cart-img{
        width: 100%;
        height: 100%;
        object-fit: scale-down;
    }

    .priceProduct{
        color: var(--Color-Style-Primary, #222D5A);
        font-size: 15px;
        font-style: normal;
        font-weight: 700;
        line-height: normal;
        white-space: nowrap;
    }

    .cart-item-skeleton {
        direction: rtl;
    }

    @media (max-width: 576px) {
        .cart-item {
            gap: 12px;
            min-height: 98px;
            padding: 12px;
        }

        .cartImg-section {
            flex-basis: 74px;
            width: 74px;
            height: 74px;
        }

        .top-title {
            gap: 8px;
        }

        .top-title .main-title,
        .priceProduct {
            font-size: 14px;
        }
    }
</style>

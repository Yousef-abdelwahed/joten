export function useProductCart({
  product,
  cartNum,
  selectedImageUrl,
  previewBackgroundImage,
  formattedTotalPrice,
  finalSelectedColorDisplay,
  selectedSizeDisplay,
  service_details,
  showCartMiniPulse,
  successAddToCart,
  addedCartItem,
  cartNoticeDuration,
  cartMiniDuration,
  isOutOfStock,
  selectedSize,
  selectedGradient,
  axios,
  config,
  t,
  locale,
  errorToast,
  successToast,
  openAuthDialog,
  cartVal,
  loadingCart,
  loadingfav,
  textCoped,
}) {
  let cartNoticeTimer;
  let cartMiniTimer;

const getAddedCartImage = () =>
  selectedImageUrl.value ||
  previewBackgroundImage.value ||
  product.value?.image ||
  "";

const buildAddedCartItem = () => ({
  name: product.value?.name || "",
  image: getAddedCartImage(),
  price: formattedTotalPrice.value || product.value?.min_price || "",
  variant:
    product.value?.type === "multi"
      ? [finalSelectedColorDisplay.value, selectedSizeDisplay.value]
          .filter(Boolean)
          .join(" - ")
      : service_details.value?.name || service_details.value?.title || "",
});

const closeCartNotice = () => {
  clearTimeout(cartMiniTimer);
  clearTimeout(cartNoticeTimer);
  showCartMiniPulse.value = false;
  successAddToCart.value = false;
};

const showCartNotice = () => {
  clearTimeout(cartMiniTimer);
  clearTimeout(cartNoticeTimer);
  addedCartItem.value = buildAddedCartItem();
  successAddToCart.value = false;
  showCartMiniPulse.value = true;

  cartMiniTimer = setTimeout(() => {
    showCartMiniPulse.value = false;
    successAddToCart.value = true;

    cartNoticeTimer = setTimeout(() => {
      successAddToCart.value = false;
    }, cartNoticeDuration);
  }, cartMiniDuration);
};


// Copy link

const copyLink = () => {
  if (!navigator?.clipboard?.writeText) return;

  navigator.clipboard.writeText(window.location.href);
  textCoped.value = true;
  setTimeout(() => {
    textCoped.value = false;
  }, 800);
};

// Add to cart

const isExplicitApiError = (payload) =>
  ["error", "exception", "blocked", "unauthenticated"].includes(
    String(payload?.key || payload?.status || "").toLowerCase(),
  );

const isSuccessfulApiResponse = (res) => {
  const payload = res?.data || {};
  const responseKey = String(payload.key || payload.status || "").toLowerCase();

  if (responseKey === "success" || payload.success === true) {
    return true;
  }

  return (
    res?.status >= 200 && res?.status < 300 && !isExplicitApiError(payload)
  );
};

const buildIdentityHeaders = () => {
  const headers = {
    lang: locale.value,
  };
  const token = useCookie("token").value;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return { headers };
};

const addToCart = async (product) => {
  if (isOutOfStock.value) {
    errorToast(t("Products.out_of_stock"));
    return;
  }

  if (!selectedSize.value && product?.type == "multi") {
    errorToast(t("Products.select_size"));
    return;
  }

  if (product?.type == "simple" && !service_details.value) {
    errorToast(t("Service.select_size"));
    return;
  }

  loadingCart.value = true;

  try {
    const fd = new FormData();
    fd.append("product_id", product.id);

    if (product?.type == "multi") {
      fd.append("product_color_id", selectedGradient.value);
      fd.append("product_size_id", selectedSize.value);
    }

    fd.append("quantity", cartNum.value);

    if (product?.type == "simple") {
      fd.append("product_standard_id", service_details.value.id);
    }

    const token = useCookie("token").value;
    let url = "add-to-cart";
    if (!token) {
      const { getGuestId } = useGuestUser();
      const guestId = await getGuestId();
      if (!guestId) {
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, buildIdentityHeaders());

    if (isSuccessfulApiResponse(res)) {
      showCartNotice();
      cartVal.value = Number(cartVal.value || 0) + 1;
    } else {
      errorToast(res?.data?.msg || t("validation.general_error"));
    }
  } catch (error) {
    console.error("Add to cart failed:", error);
    errorToast(error?.response?.data?.msg || t("validation.general_error"));
  } finally {
    loadingCart.value = false;
  }
};

// Add favorite

const addToFavautire = async (prod) => {
  loadingfav.value = true;

  try {
    const token = useCookie("token").value;
    let url = `favorite-product/${prod.id}`;
    const fd = new FormData();

    if (!token) {
      const { getGuestId } = useGuestUser();
      const guestId = await getGuestId();
      if (!guestId) {
        errorToast(t("validation.general_error"));
        return;
      }
      appendGuestIdToFormData(fd, guestId);
      url = withGuestIdQuery(url, guestId);
    }

    const res = await axios.post(url, fd, buildIdentityHeaders());

    if (response(res) == "success") {
      prod.is_favorite = !prod.is_favorite;
      successToast(res.data.msg);
    } else {
      errorToast(res.data.msg);
    }
  } catch (error) {
    errorToast(error?.response?.data?.msg || t("validation.general_error"));
  } finally {
    loadingfav.value = false;
  }
};

// update counter
const updateCounter = (action, quantity) => {
  if (action === "plus") {
    if (cartNum.value < quantity) {
      cartNum.value++;
    }
  } else if (action === "minus" && cartNum.value > 1) {
    cartNum.value--;
  }
};



  const clearCartTimers = () => {
    clearTimeout(cartMiniTimer);
    clearTimeout(cartNoticeTimer);
  };

  return {
    getAddedCartImage,
    buildAddedCartItem,
    closeCartNotice,
    showCartNotice,
    copyLink,
    isExplicitApiError,
    isSuccessfulApiResponse,
    addToCart,
    addToFavautire,
    updateCounter,
    clearCartTimers,
  };
}

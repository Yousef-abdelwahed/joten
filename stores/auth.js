import { defineStore } from "pinia";

// success response
const { response } = responseApi();

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: {
      phone: "",
      country_code: "",
    },
    token: null,
    isLoggedIn: false,
    newPhone: null,
    notificationToken: null,
    test: 'test key',
    currentemail: null,
    currentPasword: null,
    lat: null,
    lng: null,
    socialData: null,
    cartVal: 0,
    device_id: 'test',
    updateNotificationCount: 0,
    logo: '',
  }),
  actions: {
    // Sign In

    async signInHandler(formData) {

      const { data, error } = await submitApiForm("sign-in?count_notifications", formData);
    
      if (error) {
        console.error("Sign-in error:", error);
        return { status: "error", msg: error.message || "An error occurred" };
      }
    
      // console.log(data.key, "data.key");
      if (data.key === "needActive") {
        return { status: "needActive", msg: data.msg };
      }
    
      if (data.key === "success") {
        this.user = data.data;
        this.token = data.data.token;
        this.isLoggedIn = true;
        // navigateTo("/");
        return { status: "success", msg: data.msg };
      } else {
        return { status: "error", msg: data.msg };
      }
    },

    // Sign Up
    
    // async signUpHandler(formData) {
    //   const resData = await axios.post("sign-up", formData);
    //   if (response(resData) == "success") {
    //     this.user = resData.data.data;
    //     return { status: "success", msg: resData.data.msg };
    //   } else {
    //     return { status: "error", msg: resData.data.msg };
    //   }
    // },

    async signUpHandler(formData) {
      const { data, error } = await submitApiForm("sign-up", formData);
    
      if (error) {
        console.error("Sign-up error:", error);
        return { status: "error", msg: error.message || "An error occurred" };
      }
    
      if (data.key === "success") {
        this.user = data.data;
        return { status: "success", msg: data.msg };
      } else if (data.key === "needApprove") {
        return { status: "needApprove", msg: data.msg };
      } else {
        return { status: "error", msg: data.msg };
      }
    },

    // Verification Code
    async verificationHandler(formData) {
      const axios = useApi();
      const resData = await axios.post("activate?_method=patch", formData);
      if (response(resData) == "success") {
        this.token = resData.data.data.token;
        // console.log(resData.data.data.token, "token");
        useCookie("token").value = resData.data.data.token;
        useCookie("user_type").value = resData.data.data.user_type;
        this.user = resData.data.data;
        this.isLoggedIn = true;
        return { status: "success", msg: resData.data.msg };
      }else if (response(resData) == "needApprove") {
        return { status: "needApprove", msg: resData.data.msg };
      }
       else {
        return { status: "error", msg: resData.data.msg };
      }
    },
    async verificationChangePhone(formData) {
      const axios = useApi();
      const resData = await axios.post("check-current-phone-code", formData,
        {
          headers: { Authorization: `Bearer ${this.token}` },
        }
      );
      if (response(resData) == "success") {
        return { status: "success", msg: resData.data.msg };
      }else if (response(resData) == "needApprove") {
        return { status: "needApprove", msg: resData.data.msg };
      }
       else {
        return { status: "error", msg: resData.data.msg };
      }
    },
    async verificationChangeNewPhone(formData) {
      const axios = useApi();
      const resData = await axios.post("change-phone-check-code", formData,
        {
          headers: { Authorization: `Bearer ${this.token}` },
        }
      );
      if (response(resData) == "success") {
        return { status: "success", msg: resData.data.msg };
      }else if (response(resData) == "needApprove") {
        return { status: "needApprove", msg: resData.data.msg };
      }
       else {
        return { status: "error", msg: resData.data.msg };
      }
    },

    // update Profile
    // async profileHandler(formData) {
    //   const config = {
    //     headers: { Authorization: `Bearer ${this.token}` },
    //   };

    //   const resData = await axios.post(
    //     "update-profile",
    //     formData,
    //     config
    //   );
    //   if (response(resData) == "success") {
    //     this.user = resData.data.data;
    //     return { status: "success", msg: resData.data.msg };
        
    //   } else {
    //     return { status: "error", msg: resData.data.msg };
    //   }
    // },

    async profileHandler(formData) {
      const { data, error } = await submitApiForm(
        "update-profile?_method=put",
        formData,
        true,
        "POST",
        {
          headers: {
            Authorization: `Bearer ${this.token}`
          }
        }
      );
    
      if (error) {
        console.error("Profile update error:", error);
        return { status: "error", msg: error.message || "An error occurred" };
      }
    
      if (data.key === "success") {
        this.user = data.data;
        return { status: "success", msg: data.msg };
      } else {
        return { status: "error", msg: data.msg };
      }
    },
    

    // New Phone
    async phoneHandler(formData, newPhone) {
      const axios = useApi();
      const config = {
        headers: { Authorization: `Bearer ${this.token}` },
      };

      const resData = await axios.post(
        "change-phone-send-code",
        formData,
        config
      );
      if (response(resData) == "success") {
        this.newPhone = newPhone;
        navigateTo("/mobile-activate-code");
        return { status: "success", msg: resData.data.msg };
      } else {
        return { status: "error", msg: resData.data.msg };
      }
    },

    // Logout
    async logoutHandler() {
      const axios = useApi();
      const config = {
        headers: { Authorization: `Bearer ${this.token}` },
      };

      const resData = await axios.delete("sign-out", config);
      console.log(resData.data.key, "Dataaaa");
      
      if (
        resData.data.key == "success" ||
        resData.data.key == "blocked" ||
        resData.data.key == "unauthenticated"
        || resData.data.key == "needActive"
      ) {
        const globalStore = useGlobalStore();
        globalStore.countries = [];
        globalStore.isCountriesLoaded = false;
        this.token = null;
        this.user = {
          phone: "",
          country_code: "",
        };
        useCookie("user_type").value = null;
        this.isLoggedIn = false;
        navigateTo("/");
        return { status: "success", msg: resData.data.msg };
      } else {
        return { status: "error", msg: resData.data.msg };
      }
    },

    // delete account
    async deleteAccountHandler() {
      const axios = useApi();
      const config = {
        headers: { Authorization: `Bearer ${this.token}` },
      };

      const resData = await axios.post("delete-account", '' ,config);
      if (
        response(resData) == "success" ||
        response(resData) == "blocked" ||
        response(resData) == "unauthenticated"
      ) {
        
        this.token = null;
        this.user = {
          phone: "",
          country_code: "",
          image: null,
          email: null,
          name: null
        };
        this.isLoggedIn = false;
        return { status: "success", msg: resData.data.msg };
      } else {
        return { status: "error", msg: resData.data.msg };
      }
    },

    // chnage mail
    async changeMailHandler(formData, currentemail, currentPasword) {
      const axios = useApi();
      const config = {
        headers: { Authorization: `Bearer ${this.token}` },
      };

      const resData = await axios.post(
        "change-email-send-code",
        formData,
        config
      );
      if (response(resData) == "success") {
        this.currentemail = currentemail;
        this.currentPasword = currentPasword;
        navigateTo('/email-activate-code');
        return { status: "success", msg: resData.data.msg };
      } else {
        return { status: "error", msg: resData.data.msg };
      }
    },

    // get social Data
    async getsocials() {
      if (this.socialData?.length) {
        return { status: "success", data: this.socialData };
      }

      const { data, error } = await submitApiForm("socials", "", "needTokenNo", "get");
      if (error) {
        console.error("Get social error:", error);
        return { status: "error", msg: error.message || "An error occurred" };
      }
      if (data.key === "success") {
        this.socialData = data.data;
        return { status: "success", data: this.socialData };
      }
    },

  },
  persist: {
    storage: piniaPluginPersistedstate.cookies({
      sameSite: "strict",
    }),
  },
});

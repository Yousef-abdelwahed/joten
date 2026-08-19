/** Module-level: cannot put functions in useState (SSR serialization). */
let pendingAuthSuccessCallback = null;

export const useAuthDialog = () => {
  const authDialogVisible = useState("auth-dialog-visible", () => false);
  const authDialogView = useState("auth-dialog-view", () => "login");
  const authRedirectPath = useState("auth-redirect-path", () => "");

  const openAuthDialog = (view = "login", options = {}) => {
    authDialogView.value = view;
    authRedirectPath.value = options.redirectPath || "";
    pendingAuthSuccessCallback =
      typeof options.onSuccess === "function" ? options.onSuccess : null;
    authDialogVisible.value = true;
  };

  const closeAuthDialog = () => {
    authDialogVisible.value = false;
  };

  const consumeAuthRedirectPath = () => {
    const redirectPath = authRedirectPath.value;
    authRedirectPath.value = "";
    return redirectPath;
  };

  const consumeAuthSuccessCallback = () => {
    const callback = pendingAuthSuccessCallback;
    pendingAuthSuccessCallback = null;
    return callback;
  };

  return {
    authDialogVisible,
    authDialogView,
    authRedirectPath,
    openAuthDialog,
    closeAuthDialog,
    consumeAuthRedirectPath,
    consumeAuthSuccessCallback,
  };
};

type ColorPreviewSource = {
  hexa_num?: string | null;
  color?: string | null;
  image?: string | null;
};

const getImageValue = (value?: string | null) => {
  if (!value || typeof value !== "string") return "";

  const image = value.trim();
  return image && image !== "null" && image !== "undefined" ? image : "";
};

const normalizeCssColor = (value?: string | null) => {
  if (!value || typeof value !== "string") return "";

  const color = value.trim();

  if (/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) {
    return color;
  }

  if (/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) {
    return `#${color}`;
  }

  if (/^(rgb|rgba|hsl|hsla)\(/i.test(color)) {
    return color;
  }

  return "";
};

export const useColorPreviewStyle = () => {
  const getColorValue = (source?: ColorPreviewSource | null) => {
    return normalizeCssColor(source?.hexa_num || source?.color);
  };

  const getColorPreviewStyle = (source?: ColorPreviewSource | null) => {
    const image = getImageValue(source?.image);

    if (image) {
      return {
        backgroundImage: `url("${image}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      };
    }

    return {
      backgroundColor: getColorValue(source) || "#f3f4f6",
    };
  };

  const getColorBorderColor = (source?: ColorPreviewSource | null, fallback = "#ccc") => {
    return getColorValue(source) || fallback;
  };

  return {
    getColorBorderColor,
    getImageValue,
    getColorPreviewStyle,
    normalizeCssColor,
  };
};

 export const getAccessToken = () => {
   try {
     const raw = localStorage.getItem("auth");
     if (!raw) return null;
     const parsed = JSON.parse(raw);
     return parsed?.token || null;
   } catch { return null; }
};

 export default getAccessToken();
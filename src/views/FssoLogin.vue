<template>
  <div class="FssoLogin-page"></div>
</template>
<script setup>
import { authentication } from "@/api/authentication.js";
import { getToken, setToken, setExpiresIn, removeToken } from "@/utils/auth";
const route = useRoute();
const router = useRouter();
const store = useStore();
onMounted(() => {
  const { ticket } = route.query;
  let phonenumber = undefined;
  let smsUid = undefined;
  let openPhone = 1;
  console.log(13, ticket);
  if (!ticket) {
    router.push({
      path: "/login",
      query: { ticket, phonenumber, smsUid, openPhone },
    });
    return false;
  }
  authentication({ ticket })
    .then((res) => {
      phonenumber = res.data?.phonenumber;
      smsUid = res.data?.smsUid;
      openPhone = res.data?.securityVerification ?? 1;
      if (openPhone == 1) {
        setToken(res.data?.access_token);
        store?.commit("SET_TOKEN", res.data?.access_token);
        setExpiresIn(res.data?.expires_in);
        store?.commit("SET_EXPIRES_IN", res.data?.expires_in);
        router.push({ path: "/" });
        return false;
      }
      router.push({
        path: "/login",
        query: { ticket, phonenumber, smsUid, openPhone },
      });
    })
    .catch(() => {
      router.push({
        path: "/login",
        query: { ticket, phonenumber, smsUid, openPhone },
      });
    });
});
</script>
<style lang="scss" scoped>
.FssoLogin-page {
  width: 100vw;
  height: 100vh;
  background: url("/index.gif") no-repeat;
  background-size: cover;
}
</style>
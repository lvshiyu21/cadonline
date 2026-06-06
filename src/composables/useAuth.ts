import { computed, ref } from "vue";
import { LS_KEY } from "@/constants";

const token = ref<string | null>(localStorage.getItem(LS_KEY));

export function useAuth() {
  function getToken(): string | null {
    return token.value;
  }

  function setToken(t: string | null) {
    token.value = t;
    if (t) localStorage.setItem(LS_KEY, t);
    else localStorage.removeItem(LS_KEY);
  }

  const isLoggedIn = computed(() => !!token.value);

  return { token, getToken, setToken, isLoggedIn };
}

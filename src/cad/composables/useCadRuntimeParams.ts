import { computed, onMounted, onUnmounted, ref } from "vue";

function readRuntimeParams(): URLSearchParams {
  const merged = new URLSearchParams(window.location.search);
  const hash = window.location.hash || "";
  const queryIndex = hash.indexOf("?");
  if (queryIndex >= 0) {
    const hashParams = new URLSearchParams(hash.slice(queryIndex + 1));
    for (const [key, value] of hashParams.entries()) {
      merged.set(key, value);
    }
  }
  return merged;
}

export function useCadRuntimeParams() {
  const params = ref<URLSearchParams>(readRuntimeParams());

  const update = () => {
    params.value = readRuntimeParams();
  };

  onMounted(() => {
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
  });

  onUnmounted(() => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  });

  const getParam = (key: string) =>
    computed(() => {
      const value = params.value.get(key);
      return value == null ? "" : value.trim();
    });

  return {
    params,
    getParam,
  };
}

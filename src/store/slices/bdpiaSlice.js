import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const initialState = {
  status: "",
  errorCode: null,
  session: null,
  completeOk: false,
  completeError: false,
};

function resolveToken(explicitToken, getState) {
  const fromStore = getState?.()?.user?.user?.token;
  const token = explicitToken || fromStore || "";
  return typeof token === "string" ? token.trim() : "";
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

function mapErrorCode(error) {
  const status = error.response?.status;
  if (status === 401 || status === 403) return "ACCESS_DENIED";
  return "GENERIC";
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitIfGenerating(sessionId, data, token, dispatch) {
  let current = data;
  while (current?.status === "generating_screens") {
    dispatch(setBdpiaSession(current));
    await sleep(2000);
    const { data: fresh } = await axios.get(
      `${BASE_URL}/bdpia/sessions/${sessionId}`,
      { headers: authHeaders(token) },
    );
    current = fresh;
  }
  return current;
}

export const startBdpiaSession = createAsyncThunk(
  "bdpia/startSession",
  async ({ token, mascot, mode }, { rejectWithValue, getState, dispatch }) => {
    try {
      const authToken = resolveToken(token, getState);
      if (!authToken) {
        return rejectWithValue({ code: "ACCESS_DENIED" });
      }
      const businessId = localStorage.getItem("businessId");
      const { data } = await axios.post(
        `${BASE_URL}/bdpia/sessions`,
        {
          mascot,
          mode,
          businessId: businessId ? Number(businessId) : undefined,
        },
        { headers: authHeaders(authToken) },
      );
      const sessionId = data?.sessionId;
      if (sessionId && data?.status === "generating_screens") {
        return await waitIfGenerating(sessionId, data, authToken, dispatch);
      }
      return data;
    } catch (error) {
      return rejectWithValue({ code: mapErrorCode(error) });
    }
  },
);

export const getBdpiaSession = createAsyncThunk(
  "bdpia/getSession",
  async ({ token, id }, { rejectWithValue, getState }) => {
    try {
      const authToken = resolveToken(token, getState);
      if (!authToken) {
        return rejectWithValue({ code: "ACCESS_DENIED" });
      }
      const { data } = await axios.get(`${BASE_URL}/bdpia/sessions/${id}`, {
        headers: authHeaders(authToken),
      });
      return data;
    } catch (error) {
      return rejectWithValue({ code: mapErrorCode(error) });
    }
  },
);

export const submitBdpiaAnswer = createAsyncThunk(
  "bdpia/submitAnswer",
  async ({ token, id, screenKey, response }, { rejectWithValue, getState, dispatch }) => {
    try {
      const authToken = resolveToken(token, getState);
      if (!authToken) {
        return rejectWithValue({ code: "ACCESS_DENIED" });
      }
      const { data } = await axios.post(
        `${BASE_URL}/bdpia/sessions/${id}/answers`,
        { screenKey, response },
        { headers: authHeaders(authToken) },
      );
      const sessionId = data?.sessionId ?? id;
      if (data?.status === "generating_screens") {
        return await waitIfGenerating(sessionId, data, authToken, dispatch);
      }
      return data;
    } catch (error) {
      return rejectWithValue({ code: mapErrorCode(error) });
    }
  },
);

export const goBackBdpia = createAsyncThunk(
  "bdpia/goBack",
  async ({ token, id }, { rejectWithValue, getState }) => {
    try {
      const authToken = resolveToken(token, getState);
      if (!authToken) {
        return rejectWithValue({ code: "ACCESS_DENIED" });
      }
      const { data } = await axios.post(
        `${BASE_URL}/bdpia/sessions/${id}/back`,
        {},
        { headers: authHeaders(authToken) },
      );
      return data;
    } catch (error) {
      return rejectWithValue({ code: mapErrorCode(error) });
    }
  },
);

export const completeBdpia = createAsyncThunk(
  "bdpia/complete",
  async ({ token, id }, { rejectWithValue, getState }) => {
    try {
      const authToken = resolveToken(token, getState);
      if (!authToken) {
        return rejectWithValue({ code: "ACCESS_DENIED" });
      }
      const { data } = await axios.post(
        `${BASE_URL}/bdpia/sessions/${id}/complete`,
        {},
        { headers: authHeaders(authToken) },
      );
      return data;
    } catch (error) {
      return rejectWithValue({ code: mapErrorCode(error) });
    }
  },
);

const bdpiaSlice = createSlice({
  name: "bdpia",
  initialState,
  reducers: {
    resetBdpia(state) {
      state.status = "";
      state.errorCode = null;
      state.session = null;
      state.completeOk = false;
      state.completeError = false;
    },
    setBdpiaSession(state, action) {
      state.session = action.payload;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.status = "loading";
      state.errorCode = null;
    };
    const sessionFulfilled = (state, action) => {
      state.status = "idle";
      state.session = action.payload;
    };
    const sessionRejected = (state, action) => {
      state.status = "error";
      state.errorCode = action.payload?.code ?? "GENERIC";
    };

    builder
      .addCase(startBdpiaSession.pending, pending)
      .addCase(startBdpiaSession.fulfilled, sessionFulfilled)
      .addCase(startBdpiaSession.rejected, sessionRejected)
      .addCase(getBdpiaSession.fulfilled, sessionFulfilled)
      .addCase(getBdpiaSession.rejected, sessionRejected)
      .addCase(submitBdpiaAnswer.pending, pending)
      .addCase(submitBdpiaAnswer.fulfilled, sessionFulfilled)
      .addCase(submitBdpiaAnswer.rejected, sessionRejected)
      .addCase(goBackBdpia.pending, pending)
      .addCase(goBackBdpia.fulfilled, sessionFulfilled)
      .addCase(goBackBdpia.rejected, sessionRejected)
      .addCase(completeBdpia.pending, (state) => {
        state.completeOk = false;
        state.completeError = false;
        state.status = "loading";
      })
      .addCase(completeBdpia.fulfilled, (state) => {
        state.status = "idle";
        state.completeOk = true;
        state.completeError = false;
      })
      .addCase(completeBdpia.rejected, (state, action) => {
        state.status = "error";
        state.completeError = true;
        state.errorCode = action.payload?.code ?? "GENERIC";
      });
  },
});

export const { resetBdpia, setBdpiaSession } = bdpiaSlice.actions;
export default bdpiaSlice.reducer;
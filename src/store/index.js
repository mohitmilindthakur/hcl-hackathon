import { configureStore } from "@reduxjs/toolkit";
import fundTransferReducer from "../pages/fundtransfer/store/fundTransferSlice.js";

export const store = configureStore({
  reducer: {
    fundTransfer: fundTransferReducer,
  },
});

export default store;

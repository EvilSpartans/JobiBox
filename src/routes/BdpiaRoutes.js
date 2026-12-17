import React from "react";
import { Route, Navigate } from "react-router-dom";

import BdpiaScreen from "../screens/bdpia/BdpiaScreen";

const BdpiaRoutes = ({ token }) => [
  <Route
    key="bdpia"
    path="/bdpia"
    element={token ? <BdpiaScreen /> : <Navigate to="/welcome" />}
  />,
];

export default BdpiaRoutes;
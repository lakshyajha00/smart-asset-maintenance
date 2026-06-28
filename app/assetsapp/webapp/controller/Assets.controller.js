sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, MessageToast, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("com.maintenance.assetsapp.controller.Assets", {
        onInit() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteAssets").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched(oEvent) {
            const oQuery = oEvent.getParameter("arguments")["?query"];
            const oTable = this.byId("assetsTable");
            const oBinding = oTable.getBinding("items");
            if (oQuery && oQuery.status) {
                const oFilter = new Filter("status", FilterOperator.EQ, oQuery.status);
                oBinding.filter([oFilter]);
            } else {
                oBinding.filter([]);
            }
        },

        onAssetSelect(oEvent) {
            const oItem = oEvent.getSource();
            const oContext = oItem.getBindingContext();
            const sAssetId = oContext.getProperty("ID");
            this.getOwnerComponent().getRouter().navTo("RouteWorkOrders", {
                assetId: sAssetId
            });
        },

        onSearch(oEvent) {
            const sQuery = oEvent.getParameter("query") || oEvent.getParameter("newValue");
            const oTable = this.byId("assetsTable");
            const oBinding = oTable.getBinding("items");
            if (sQuery && sQuery.length > 0) {
                const oFilter = new Filter({
                    path: "name",
                    operator: FilterOperator.Contains,
                    value1: sQuery,
                    caseSensitive: false
                });
                oBinding.filter([oFilter]);
            } else {
                oBinding.filter([]);
            }
        },

        onNavBack() {
            this.getOwnerComponent().getRouter().navTo("RouteDashboard");
        }
    });
});
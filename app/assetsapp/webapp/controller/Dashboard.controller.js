sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], (Controller, JSONModel) => {
    "use strict";

    return Controller.extend("com.maintenance.assetsapp.controller.Dashboard", {
        onInit() {
            const oDashboardModel = new JSONModel({
                totalAssets: 0,
                openOrders: 0,
                pendingOrders: 0,
                closedOrders: 0
            });
            this.getView().setModel(oDashboardModel, "dashboard");

            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteDashboard").attachPatternMatched(this._loadData, this);
        },

        _loadData() {
            const oModel = this.getView().getModel();
            const oDashboardModel = this.getView().getModel("dashboard");

            oModel.bindList("/Assets").requestContexts().then((aAssets) => {
                oDashboardModel.setProperty("/totalAssets", aAssets.length);
            });

            oModel.bindList("/WorkOrders").requestContexts().then((aOrders) => {
                const open = aOrders.filter(o => o.getProperty("status") === "open").length;
                const pending = aOrders.filter(o => o.getProperty("status") === "pendingApproval").length;
                const closed = aOrders.filter(o => o.getProperty("status") === "closed").length;
                oDashboardModel.setProperty("/openOrders", open);
                oDashboardModel.setProperty("/pendingOrders", pending);
                oDashboardModel.setProperty("/closedOrders", closed);
            });
        },

       onNavToAssets() {
    this.getOwnerComponent().getRouter().navTo("RouteAssets", {}, true);
},
onTileAssets() {
    this.getOwnerComponent().getRouter().navTo("RouteAssets");
},

onTileOpen() {
    this.getOwnerComponent().getRouter().navTo("RouteAllWorkOrders", {
        "?query": { status: "open" }
    });
},

onTilePending() {
    this.getOwnerComponent().getRouter().navTo("RouteAllWorkOrders", {
        "?query": { status: "pendingApproval" }
    });
},

onTileClosed() {
    this.getOwnerComponent().getRouter().navTo("RouteAllWorkOrders", {
        "?query": { status: "closed" }
    });
       }
    });
});

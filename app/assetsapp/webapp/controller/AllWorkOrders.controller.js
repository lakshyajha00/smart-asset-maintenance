sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (Controller, Filter, FilterOperator, MessageToast, MessageBox) => {
    "use strict";

    return Controller.extend("com.maintenance.assetsapp.controller.AllWorkOrders", {
        onInit() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteAllWorkOrders").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched(oEvent) {
            const oQuery = oEvent.getParameter("arguments")["?query"];
            const oTable = this.byId("allWorkOrdersTable");
            const oBinding = oTable.getBinding("items");
            if (oQuery && oQuery.status) {
                const oFilter = new Filter("status", FilterOperator.EQ, oQuery.status);
                oBinding.filter([oFilter]);
            } else {
                oBinding.filter([]);
            }
        },

        onNavBack() {
            this.getOwnerComponent().getRouter().navTo("RouteDashboard");
        },

        onDeleteSelected() {
            const oTable = this.byId("allWorkOrdersTable");
            const aSelectedItems = oTable.getSelectedItems();
            if (aSelectedItems.length === 0) {
                MessageToast.show("Koi item select nahi kiya!");
                return;
            }
            MessageBox.confirm(`${aSelectedItems.length} work order(s) delete karna chahte ho?`, {
                onClose: (sAction) => {
                    if (sAction === "OK") {
                        const aDeletePromises = aSelectedItems.map(oItem =>
                            oItem.getBindingContext().delete()
                        );
                        Promise.all(aDeletePromises).then(() => {
                            MessageToast.show("Work Orders deleted!");
                            oTable.removeSelections();
                        }).catch((err) => {
                            MessageToast.show("Error: " + err.message);
                        });
                    }
                }
            });
        }
    });
});

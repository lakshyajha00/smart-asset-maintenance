sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Item"
], (Controller, Filter, FilterOperator, Fragment, MessageToast, MessageBox, Item) => {
    "use strict";

    return Controller.extend("com.maintenance.assetsapp.controller.WorkOrders", {
        onInit() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteWorkOrders").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched(oEvent) {
            this._sAssetId = oEvent.getParameter("arguments").assetId;
            const oTable = this.byId("workOrdersTable");
            const oBinding = oTable.getBinding("items");
            oBinding.filter(new Filter("asset_ID", FilterOperator.EQ, this._sAssetId));
        },

        onNavBack() {
            this.getOwnerComponent().getRouter().navTo("RouteAssets");
        },

        onCreatePress() {
            if (!this._oDialog) {
                Fragment.load({
                    id: this.getView().getId(),
                    name: "com.maintenance.assetsapp.fragment.CreateWorkOrder",
                    controller: this
                }).then((oDialog) => {
                    this._oDialog = oDialog;
                    this.getView().addDependent(oDialog);
                    this._loadTechnicians();
                    oDialog.open();
                });
            } else {
                this._loadTechnicians();
                this._oDialog.open();
            }
        },

        _loadTechnicians() {
            const oModel = this.getView().getModel();
            const oSelect = this.byId("technicianSelect");
            oModel.bindList("/Technicians").requestContexts().then((aContexts) => {
                const aItems = aContexts.map((oCtx) => new Item({
                    key: oCtx.getProperty("ID"),
                    text: oCtx.getProperty("name")
                }));
                oSelect.removeAllItems();
                oSelect.addItem(new Item({ key: "", text: "-- Select Technician --" }));
                aItems.forEach(item => oSelect.addItem(item));
            });
        },

        onCreateConfirm() {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            const sDesc = this.byId("descInput").getValue();
            const sPriority = this.byId("prioritySelect").getSelectedKey();
            const sTechId = this.byId("technicianSelect").getSelectedKey();
            const oModel = this.getView().getModel();
            const oListBinding = oModel.bindList("/WorkOrders");
            oListBinding.create({
                asset_ID: this._sAssetId,
                technician_ID: sTechId || null,
                description: sDesc,
                priority: sPriority,
                status: "open"
            });
            MessageToast.show(oBundle.getText("workOrderCreated"));
            this._oDialog.close();
        },

        onCreateCancel() {
            this._oDialog.close();
        },

        onSubmit(oEvent) {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            const oContext = oEvent.getSource().getParent().getParent().getBindingContext();
            const sId = oContext.getProperty("ID");
            const oModel = this.getView().getModel();
            const oAction = oModel.bindContext("/submitWorkOrder(...)");
            oAction.setParameter("workOrderId", sId);
            oAction.execute().then(() => {
                MessageToast.show(oBundle.getText("workOrderSubmitted"));
                oModel.refresh();
            }).catch((err) => {
                MessageToast.show("Error: " + err.message);
            });
        },

        onApprove(oEvent) {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            const oContext = oEvent.getSource().getParent().getParent().getBindingContext();
            const sId = oContext.getProperty("ID");
            const oModel = this.getView().getModel();
            const oAction = oModel.bindContext("/approveWorkOrder(...)");
            oAction.setParameter("workOrderId", sId);
            oAction.execute().then(() => {
                MessageToast.show(oBundle.getText("workOrderApproved"));
                oModel.refresh();
            }).catch((err) => {
                MessageToast.show("Error: " + err.message);
            });
        },

        onReject(oEvent) {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            const oContext = oEvent.getSource().getParent().getParent().getBindingContext();
            const sId = oContext.getProperty("ID");
            const oModel = this.getView().getModel();
            const oAction = oModel.bindContext("/rejectWorkOrder(...)");
            oAction.setParameter("workOrderId", sId);
            oAction.execute().then(() => {
                MessageToast.show(oBundle.getText("workOrderRejected"));
                oModel.refresh();
            }).catch((err) => {
                MessageToast.show("Error: " + err.message);
            });
        },

        onDeleteSelected() {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            const oTable = this.byId("workOrdersTable");
            const aSelectedItems = oTable.getSelectedItems();
            if (aSelectedItems.length === 0) {
                MessageToast.show(oBundle.getText("noItemSelected"));
                return;
            }
            MessageBox.confirm(`${aSelectedItems.length} ${oBundle.getText("deleteConfirm")}`, {
                onClose: (sAction) => {
                    if (sAction === "OK") {
                        const aDeletePromises = aSelectedItems.map(oItem =>
                            oItem.getBindingContext().delete()
                        );
                        Promise.all(aDeletePromises).then(() => {
                            MessageToast.show(oBundle.getText("workOrderDeleted"));
                            oTable.removeSelections();
                        }).catch((err) => {
                            MessageToast.show("Error: " + err.message);
                        });
                    }
                }
            });
        },

        onAttach(oEvent) {
            const oContext = oEvent.getSource().getParent().getParent().getBindingContext();
            this._sAttachWorkOrderId = oContext.getProperty("ID");
            if (!this._oAttachDialog) {
                Fragment.load({
                    id: this.getView().getId() + "attach",
                    name: "com.maintenance.assetsapp.fragment.AttachPhoto",
                    controller: this
                }).then((oDialog) => {
                    this._oAttachDialog = oDialog;
                    this.getView().addDependent(oDialog);
                    oDialog.open();
                });
            } else {
                this._oAttachDialog.open();
            }
        },

       onUploadConfirm() {
    const sId = this.getView().getId() + "attach--fileUploader";
    const oFileUploader = sap.ui.getCore().byId(sId);
    
    if (!oFileUploader) {
        MessageToast.show("File uploader nahi mila!");
        return;
    }

    const oInputDom = oFileUploader.getDomRef("fu");
    const oFile = oInputDom && oInputDom.files && oInputDom.files[0];

    if (!oFile) {
        MessageToast.show("Koi file select nahi ki!");
        return;
    }

    const oModel = this.getView().getModel();
    const oListBinding = oModel.bindList("/Attachments");

    oListBinding.create({
        workOrder_ID: this._sAttachWorkOrderId,
        fileName: oFile.name,
        mediaType: oFile.type
    });

    MessageToast.show("Photo attached: " + oFile.name);
    this._oAttachDialog.close();
},

        onUploadCancel() {
            this._oAttachDialog.close();
        }
    });
});
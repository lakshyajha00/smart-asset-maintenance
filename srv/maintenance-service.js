const cds = require('@sap/cds')

module.exports = class MaintenanceService extends cds.ApplicationService {
    async init() {
        this.on('submitWorkOrder', async (req) => {
            const { workOrderId } = req.data
            const db = await cds.connect.to('db')
            const { WorkOrders } = db.entities('com.maintenance')
            const order = await db.run(SELECT.one.from(WorkOrders).where({ ID: workOrderId }))
            if (!order) return req.error(404, 'Work Order not found')
            if (order.status !== 'open')
               return req.error(400, `Cannot submit: status is ${order.status}`)
            await db.run(UPDATE(WorkOrders).set({ status: 'pendingApproval' }).where({ ID: workOrderId }))
            return 'Work Order submitted for approval'
        })
        this.on('approveWorkOrder', async (req) => {
            const { workOrderId } = req.data
            const db = await cds.connect.to('db')
            const { WorkOrders } = db.entities('com.maintenance')
            const order = await db.run(SELECT.one.from(WorkOrders).where({ ID: workOrderId }))
            if (!order) return req.error(404, 'Work Order not found')
            if (order.status !== 'open' && order.status !== 'pendingApproval')
                return req.error(400, `Cannot approve: status is ${order.status}`)
            await db.run(UPDATE(WorkOrders).set({ status: 'approved' }).where({ ID: workOrderId }))
            return 'Work Order approved successfully'
        })

        this.on('rejectWorkOrder', async (req) => {
            const { workOrderId } = req.data
            const db = await cds.connect.to('db')
            const { WorkOrders } = db.entities('com.maintenance')
            const order = await db.run(SELECT.one.from(WorkOrders).where({ ID: workOrderId }))
            if (!order) return req.error(404, 'Work Order not found')
            if (order.status !== 'open' && order.status !== 'pendingApproval')
                return req.error(400, `Cannot reject: status is ${order.status}`)
            await db.run(UPDATE(WorkOrders).set({ status: 'rejected' }).where({ ID: workOrderId }))
            return 'Work Order rejected successfully'
        })

        await super.init()
    }
}

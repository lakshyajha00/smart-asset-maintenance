using com.maintenance as my from '../db/schema';

service MaintenanceService {
  entity Assets as projection on my.Assets;
  entity WorkOrders as projection on my.WorkOrders;
  entity Technicians as projection on my.Technicians;
  entity Attachments as projection on my.Attachments;

  action approveWorkOrder(workOrderId : UUID) returns String;
  action rejectWorkOrder(workOrderId : UUID) returns String;
  action submitWorkOrder(workOrderId : UUID) returns String;
}
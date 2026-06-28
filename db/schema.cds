namespace com.maintenance;
using { managed, cuid } from '@sap/cds/common';

entity Assets : cuid, managed {
  name        : String(100);
  location    : String(100);
  status      : String enum { operational; underMaintenance; decommissioned };
  workOrders  : Association to many WorkOrders on workOrders.asset = $self;
}

entity WorkOrders : cuid, managed {
  asset       : Association to Assets;
  technician  : Association to Technicians;
  description : String(500);
  priority    : String enum { low; medium; high; critical };
  status      : String enum { open; pendingApproval; approved; rejected; closed };
  attachments : Composition of many Attachments on attachments.workOrder = $self;
}

entity Technicians : cuid, managed {
  name  : String(100);
  email : String(100);
}

entity Attachments : cuid, managed {
  workOrder : Association to WorkOrders;
  fileName  : String(255);
  mediaType : String(100);
  content   : LargeBinary @Core.MediaType: mediaType;
}

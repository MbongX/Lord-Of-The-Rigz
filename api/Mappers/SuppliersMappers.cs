namespace Api.Mappers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Net;
  using System.Numerics;
  using System.Threading.Tasks;
  using api.Dto.Suppliers.Post;
  using Api.Dto.Suppliers;
  using Api.Models;

  public static class SuppliersMappers
  {
    // Get Requests Mapper
    public static SuppliersDto ToSupplierDto(this Suppliers SupplierModel)
    {
      return new SuppliersDto
      {
        SupplierID = SupplierModel.SupplierID,
        SupplierName = SupplierModel.SupplierName,
        ContactPerson = SupplierModel.ContactPerson,
        Phone = SupplierModel.Phone,
        Email = SupplierModel.Email,
        Address = SupplierModel.Address,
        CreatedDateTime = SupplierModel.CreatedDateTime,
        LastUpdatedDateTime = SupplierModel.LastUpdatedDateTime
      };
    }

    // Get Request Mapper
    public static Suppliers ToSuppliersRegistrationDto(this SuppliersRegistrationDto supplierRegistration)
    { 
      return new Suppliers
      {
        SupplierName = supplierRegistration.SupplierName,
        ContactPerson = supplierRegistration.ContactPerson,
        Phone = supplierRegistration.Phone,
        Email = supplierRegistration.Email,
        Address = supplierRegistration.Address,
        CreatedDateTime = supplierRegistration.CreatedDateTime,
        LastUpdatedDateTime = supplierRegistration.LastUpdatedDateTime
      };
    }

    // Post Endpoint Mapper
  }
}
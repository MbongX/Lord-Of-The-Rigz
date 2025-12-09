namespace Api.Mappers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;   
  using Api.Dto.Categories.Post;
  using Api.Dto.ShoppingCarts;
  using Api.Dto.ShoppingCarts.Post;
  using Api.Dto.ShoppingCarts.Put;
  using Api.Models;
  public static class ShoppingCartsMappers
  {
    //Get Request Mappers
    public static ShoppingCartsDto ToShoppingCartsDto(this ShoppingCarts shoppingCartsModel)
    {
      return new ShoppingCartsDto
      { 
        ShoppingCartID = shoppingCartsModel.ShoppingCartID,
        WalletAccountID = shoppingCartsModel.WalletAccountID,
        ProductID = shoppingCartsModel.ProductID,
        Quantity = shoppingCartsModel.Quantity,
        UnitPrice = shoppingCartsModel.UnitPrice,
        CartStatus = shoppingCartsModel.CartStatus,
        CreatedDateTime = shoppingCartsModel.CreatedDateTime,
        UpdatedDateTime = shoppingCartsModel.UpdatedDateTime
      };
    }

    //Post Request Mappers
    public static ShoppingCarts ToAssignShoppingCartDto(this AssignShoppingCartDto assignDto)
    {
      return new ShoppingCarts
      {
        //ShoppingCartID = assignDto.ShoppingCartID,
        WalletAccountID = assignDto.WalletAccountID,
        //ProductID = assignDto.ProductID,
        //Quantity = assignDto.Quantity,
        //UnitPrice = assignDto.UnitPrice,
        CartStatus = assignDto.CartStatus,
        CreatedDateTime = assignDto.CreatedDateTime,
        //AddedDateTime = assignDto.AddedDateTime,
        UpdatedDateTime = assignDto.UpdatedDateTime
      };
    }

    //Put Endpoint Mappers
    public static ShoppingCarts ToUpdateShoppingCartDto(this UpdateShoppingCartDto updateDto)
    {
      return new ShoppingCarts
      {
        ShoppingCartID = updateDto.ShoppingCartID,
        WalletAccountID = updateDto.WalletAccountID,
        ProductID = updateDto.ProductID,
        Quantity = updateDto.Quantity,
        UnitPrice = updateDto.UnitPrice,
        CartStatus = updateDto.CartStatus,
        CreatedDateTime = updateDto.CreatedDateTime,
        AddedDateTime = updateDto.AddedDateTime,
        UpdatedDateTime = updateDto.UpdatedDateTime
      };
    }

    //Delete Endpoint Mappers

    //Patch Endpoint Mappers
  }
}
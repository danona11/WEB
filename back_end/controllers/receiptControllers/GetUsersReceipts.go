package controllers

import (
	"my-project/dto/ReceiptsDto"
	"my-project/initializers"
	models "my-project/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/spf13/viper"
)

func GetUsersReceipts(ctx *gin.Context) {

	userInfo, exists := ctx.Get("user")
	if !exists {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "user unauthorized"})
		return
	}

	var user models.User = userInfo.(models.User)

	var receipts []models.Receipt

//gorm automatically queries the receipts, grabs their line items, and fetches the product details for each item in one clean operation.
	err := initializers.DB_ptr.
        Where("user_id = ?", user.UserID).
        	Preload("Products").			//single use table join - fetches the line items for each receipt
        		Preload("Products.Product").
        Find(&receipts).Error
	
	if err != nil {	
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "failed to fetch receipts"})
		return
	}

	var recCounter uint = 0
	userReceiptList := make([]dto.GetUsersReceiptResponse, 0, recCounter ) //preallocate slice with size equal to the number of receipts

	for _, receipt := range receipts {

		var rowIDCounter uint = 0 
		var productDetails []dto.ReceiptsDetails	//new empty list for each product in the receipt
		
		for _, receiptProduct := range receipt.Products {
			
			rowIDCounter++
			productPhotoURL := receiptProduct.Product.ProductPhotoURL
			if productPhotoURL == "" {
				productPhotoURL = viper.GetString("default_kit_image")
			}

			productDetails = append(productDetails, dto.ReceiptsDetails{
				RowID:              rowIDCounter,
				ProductName:        receiptProduct.Product.ProductName,
				AmountInCart:       receiptProduct.AmountInCart,
				ProductPricePerUnit:receiptProduct.ProductPrice,
				SumPrice:           ( float64(receiptProduct.AmountInCart)*receiptProduct.ProductPrice ),
				ProductPhotoURL:    productPhotoURL,
			})
		
		}
		recCounter++
		userReceiptList = append(userReceiptList,  dto.GetUsersReceiptResponse{
			ReceiptID:    	recCounter,
			SumPrice:     	receipt.SumPrice,
			ProductDetails: productDetails,
		})
		
	}

	ctx.JSON(http.StatusOK, gin.H{"receipts": userReceiptList})	//returns for each receipt the list of products and their amount in that receipt
}
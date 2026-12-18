import { useEffect, useState } from "react";
import {Box,Button,Grid,Pagination,Stack,Typography, Card , CardMedia, CardContent, CardActions, CardActionArea ,IconButton } from "@mui/material";
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import CartItem from "../../interfaces/CartItemInterface";
import { formatProductName } from '../../utils/Format'
import RemoveIcon from '@mui/icons-material/Remove'
import AddIcon from '@mui/icons-material/Add'
import { GridContainerStyle } from "../../globalStyles/GridStyle";
import { useAppSelector, useAppDispatch } from "../../Redux/ReduxHooks";
import { openSnackBar } from "../../Redux/ReduxPopupSlice";
import SearchBar from "../../components/searchBar/SearchBar";
import { GetProductsByFilters } from './ProductApiCalls'
import * as Styles from './ProductStyles'
import * as Constants from './ProductConstants'
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FilterPopup from "../../components/popups/ProductsFilter/ProductsFilterPopup";
import { useNavigate } from "react-router-dom";
import Product from "../../interfaces/ProductInterface";
import {ProductFilterRequest} from "../../interfaces/ProductFiltersInterface";


export default function ProductsPage() {

    const dispatch = useAppDispatch()
    const [productsList, setProductsList] = useState<Product[]>([])
    const [page, setPage] = useState<number>(1)
    const [amountToAdd, setAmountToAdd] = useState<Record<number,number>>({})   //list of all cards in page- each card has { key(prodID): value(amountToAdd) }
    const [myCartList, setMyCartList ] = useState<CartItem[]>([])
    const [maxPage, setMaxPage] = useState<number>(1)
    
    const [isSearching , setIsSearching] = useState<boolean>(false)
    const [isLoading , setIsLoading] = useState<boolean>(false)
    
    const [openFilterPopup , setOpenFilterPopup] = useState<boolean>(false)
    const [ currentFilters , setCurrentFilters ] = useState<ProductFilterRequest>({
        ProductTeams: [],
        ProductDesigns: [],
        ProductMinYear: 0,
        ProductMaxYear: 0,
    })

    const isFiltering = ( currentFilters.ProductTeams.length > 0 || currentFilters.ProductDesigns.length > 0 || currentFilters.ProductMinYear !== 0 || currentFilters.ProductMaxYear !== 0 )
   
    //get the username on every rerender
    //if the user logs out and logs in with another user - the cart will be updated to the new user
    const RamUserName = useAppSelector( (state) => state.user.SliceUserName )

    const nav = useNavigate()  //navigate to product page when clicking on a product card

    useEffect(() => {
        const cartID = Constants.GetCartKey(RamUserName)
        const myCart = localStorage.getItem(cartID)

        if(myCart){

            try{
                setMyCartList( JSON.parse(myCart) )//users cart products list

            }catch(err){
                
                dispatch( openSnackBar({    //open the snackbar alert - successfull
                    message: "failed to find users cart",
                    severity: "error" ,
                }))                
                console.error("failed to find users cart" , err)

                setMyCartList([])   //if the user has no cart in local storage - create an empty cart for him
            }
        }else{
            
            setMyCartList([]) //if the user has no cart in local storage - create an empty cart for him
        }

    },[RamUserName])  //runs every new user, in case of switching users


    useEffect(() => {
        if(isSearching) return  //so that the search results don't get runover by a new fetch

        const handleFetchProducts = async() =>{

            const data = await GetProductsByFilters(page , currentFilters )
            if ( data !== null ) {

                setProductsList( data.Products || [])
                setMaxPage( data.MaxPage || 1 )
            }
            setIsLoading(false)

        }

        handleFetchProducts()
    }, [page , isSearching , currentFilters ])//if the user is done searching/filtering , run again  

    const handleAddToCart = (prod:Product) => {
        
        const cartID = Constants.GetCartKey(RamUserName)

        const amountInCart = AmountInCartByID(prod.ProductID)

        let amountToAdd = AmountToAddByID(prod.ProductID)

        const updatedStock = prod.ProductStock - amountInCart    //the stock left, adding the amount user has in his cart - cant add to cart more than there is in stock

        if ( updatedStock<=0 ){
            return;
        }

        if( amountToAdd > updatedStock ) amountToAdd = updatedStock
                
        const existsIndex = myCartList.findIndex( (exists: CartItem) => exists.ProductID === prod.ProductID )
        let updatedCart : CartItem[] = []

        if ( existsIndex >= 0 ){
                updatedCart = myCartList.map(
                    (item, index) => (index === existsIndex) ? { ...item, AmountInCart: item.AmountInCart + amountToAdd } : item );
        }else {
            updatedCart = [
                ...myCartList,
                {
                    ProductID: prod.ProductID,
                    ProductName: prod.ProductName,
                    ProductTeam: prod.ProductTeam,
                    ProductDesign: prod.ProductDesign,
                    ProductYear: prod.ProductYear,
                    ProductPrice: prod.ProductPrice,
                    ProductStock: prod.ProductStock,
                    AmountInCart: amountToAdd,
                    ProductPhotoURL: prod.ProductPhotoURL,

                }
            ]
        }
        setMyCartList(updatedCart)

        localStorage.setItem( cartID , JSON.stringify(updatedCart) )

        dispatch( openSnackBar({    //open the snackbar alert - successfull
            message: `${prod.ProductName} added to cart`,
            severity: "success" ,
        }))                
  
        setAmountToAdd( (old) => ({ ...old , [prod.ProductID]:1 }) )
    }
    
    const handlePageChange = ( event:React.ChangeEvent<unknown> , value:number) =>{
        setPage(value)
    }  
    
    //insert the amount to add into the list, default:1
    const AmountToAddByID = ( prodID:number ) =>{   
        return amountToAdd[prodID] || 1
    }
    
    //product amount in cart by id
    const AmountInCartByID = ( prodID:number ) =>{
        const found = myCartList.find( (item) => item.ProductID === prodID )
        return found ? (found.AmountInCart) : 0
    }
    
    const handleChangeAmountToAdd = ( prodID:number , update:number ) =>{
        const oldAmountToAdd = AmountToAddByID(prodID)
        const newAmountToAdd = (oldAmountToAdd + update)
        setAmountToAdd( (old) => ({
            ...old , [prodID]:newAmountToAdd
        })
        )
    }

    const handleShowSearch = ( result: {prodsList: Product[] , maxPage:number } | null  ) => {
        
        if( result !== null ){
            
            setIsSearching(true)
            setProductsList( result.prodsList || [] )
            setMaxPage( result.maxPage || 1 )
        
        }else{
            setIsSearching(false)
        }
    }

    const handleOnSubmitFilters = ( newFilters: ProductFilterRequest ) => {
        setIsSearching(false)
        setCurrentFilters(newFilters)
        setPage(1)
    }


    return (
        <Box className="productsPageBox" sx={ Styles.pageBoxSx }>

            <SearchBar onSubmitSearch={handleShowSearch} searchType={"products"}  page={page} setPage={ setPage } />
            
            <IconButton onClick={ () => ( setOpenFilterPopup(true) ) } color= { isFiltering ? ("primary") : ("default") } >
                <FilterAltIcon/>
            </IconButton>
            
            <Grid container spacing={3} sx={ GridContainerStyle }>
                
                {productsList.length > 0 ? (
                
                    productsList.map( (prod) => {  
                        const productAmountInCart = AmountInCartByID(prod.ProductID)
                        const updatedStock = prod.ProductStock - productAmountInCart
                        const outOfStock = ( prod.ProductStock === 0 )  //when there is no more stock
                        const maxedOutInCart = updatedStock <= 0        //when the user has the rest of the remaining stock already in his cart
                        const amountToAddNow = AmountToAddByID(prod.ProductID)

                        return(
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={prod.ProductID}>                                
                               
                                <Card className="prodCard" sx={ Styles.cardSx(outOfStock) }>
                                    
                                    <CardActionArea onClick={ () => ( nav(`/products/${prod.ProductID}`) ) } >    
                                        <CardMedia
                                            component="img" 
                                            image={prod.ProductPhotoURL || Constants.defaultKitImage} 
                                            sx={Styles.cardImageSx}
                                        />

                                        <CardContent>
                                            <Typography variant="h4" sx={Styles.centeredTextSx(outOfStock)}>
                                                { formatProductName(prod.ProductName) }
                                            </Typography>

                                            <br/>
                                            
                                            <Typography variant="h6">
                                                {prod.ProductPrice} {Constants.CardContent.currency}
                                            </Typography>

                                            <br/>

                                            <Typography variant="h6">
                                                {Constants.CardContent.amountInCart} {productAmountInCart}
                                            </Typography>
                                            
                                            <br/>

                                            <Typography variant="h6" color={ maxedOutInCart ? Constants.CardContent.colorMaxedOutInCart : Constants.CardContent.colorNotMaxedOutInCart }>
                                                {Constants.CardContent.stockLeft} { prod.ProductStock }
                                            </Typography>


                                        </CardContent>  
                                    </CardActionArea>

                                    <CardActions>
                                        <Box sx={ Styles.amountBoxSx }>

                                            <IconButton onClick={ () => ( handleChangeAmountToAdd( prod.ProductID , -1 ) ) } disabled={ (amountToAddNow <= 1) || (maxedOutInCart) }>
                                                <RemoveIcon />
                                            </IconButton>

                                            <Typography variant="h6" sx={Styles.amountIndicatorSx}>
                                                {amountToAddNow}
                                            </Typography>

                                            <IconButton onClick={ () => ( handleChangeAmountToAdd( prod.ProductID , 1 ) ) } disabled={ ( amountToAddNow>= updatedStock ) || (maxedOutInCart) }  >
                                                <AddIcon />
                                            </IconButton>
                                        </Box>

                                        <Button 
                                            variant="contained" 
                                            color={ (outOfStock || maxedOutInCart) ? "inherit" : "primary" }
                                            endIcon={<AddShoppingCartOutlinedIcon />} 
                                            onClick={ () => handleAddToCart(prod) }
                                            disabled={ outOfStock || maxedOutInCart }
                                        >
                                            { 
                                                outOfStock ? Constants.AddToCartButton.outOfStockText :
                                                maxedOutInCart ? Constants.AddToCartButton.maxedOutInCartText :
                                                Constants.AddToCartButton.addToCartText
                                            }
                                        </Button>

                                    </CardActions>                
                                </Card>
                            </Grid>
                        )
                    })
                ) :isLoading? (
                    <Typography variant="h6" component="h6" sx={Styles.loadingTextSx}>
                        fetching products - loading...
                    </Typography>
                ) : (
                    <Typography variant="h6" component="h6" sx={Styles.loadingTextSx}>
                        no products found
                    </Typography>
                )}
            </Grid>

            <Box sx={Styles.paginationBoxSx}>
                <Stack spacing={2}>
                    <Pagination
                        count={maxPage} 
                        page={page} 
                        onChange={handlePageChange} 
                        color="primary" 
                    />
                </Stack>
            </Box>

            <FilterPopup
                open={openFilterPopup}
                onClose={() => setOpenFilterPopup(false)}
                currentFilters={currentFilters}
                onSubmit={handleOnSubmitFilters}
            />

        </Box> 
    )
}
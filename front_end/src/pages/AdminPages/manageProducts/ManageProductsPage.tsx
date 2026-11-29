import { useState , useEffect, useMemo} from "react";
import { Box , Typography , Avatar } from "@mui/material";
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import Product from "../../../interfaces/ProductInterface"
import { AdminProductsActions } from "../../../utils/AdminActions/AdminProductsActions";
import { useAppDispatch } from "../../../Redux/ReduxHooks";
import { openSnackBar } from "../../../Redux/ReduxPopupSlice";
import {fetchProducts} from "./ApiCalls"
import * as styles from "../manageUsers/Styles"
import SearchBar from "../../../components/searchBar/SearchBar";
import CartItem from "../../../interfaces/CartItemInterface";
// import * as constants from "./Constants"

export default function ManageProductsPage(){

    const dispatch = useAppDispatch()
    const [productsList, setProductsList] = useState<Product[]>([])
    const [refresh, setRefresh] = useState<boolean>(false)
    const [maxRows , setMaxRows] = useState<number>(0)
    const [paginationModel, setPaginationModel ] = useState({page:0,pageSize:6})
    const [isSearching , setIsSearching] = useState<Boolean>(false)
    const [maxPage, setMaxPage] = useState<number>(1)

    useEffect( () => {
                
        if (isSearching) return

        const handleFetchProducts = async () => {
        
            const data = await fetchProducts(paginationModel)
            if( data!==null ){
                setProductsList(data.Products)

                setMaxRows( ( data.MaxPage )*( data.ProductsPerPage ) )
            
            }else{

                dispatch( openSnackBar({    //open the snackbar alert - successfull
                    message: "failed to fetch the users",
                    severity: "error" ,
                }))                
                console.log("failed to fetch the users")
            }
        }

        handleFetchProducts()
    }, [ paginationModel.page , refresh , isSearching ])   //fetch again when page changes, or when refresh- after every admin action

    const handleShowSearch = ( result: {prodsList: CartItem[] , maxPage:number } | null  ) => {
            
        if( result !== null ){
            
            setIsSearching(true)
            setProductsList( result.prodsList )
            setMaxPage( result.maxPage * paginationModel.pageSize )

        }else{
            setIsSearching(false)
        }
    }   
    const columns = useMemo<GridColDef<Product>[]>( () => [

        { field: 'ProductID' , headerName: 'id' , width:50 },
        { field: 'ProductPhotoURL', headerName: 'view', width: 60, sortable: false , editable: false , renderCell:( (params) => ( <Avatar variant='square' src={params.row.ProductPhotoURL}/> ) ) },
        { field: 'ProductTeam', headerName: 'kit team', width: 200, editable: true },
        { field: 'ProductDesign', headerName: 'kit design', width: 200, editable: true },
        { field: 'ProductYear', headerName: 'kit year', width: 150, editable: true },
        { field: 'ProductPrice', headerName: 'price', width: 150, editable: true , renderCell:( (params) => `${params.row.ProductPrice.toFixed(2)} ILS` )},    
        { field: 'ProductStock', headerName: 'stock', width: 150, editable: true },
        { field: 'actions' , headerName: 'actions' , type:'actions' , width:210 ,sortable: false, editable: false , renderCell:( (params) => AdminProductsActions(params, setRefresh))},

    ], [] )

    return (
        <Box className="manage-products-page" sx={styles.pageBox}>
            
            <SearchBar onSubmitSearch={handleShowSearch} searchType={"products"}  page={paginationModel.page + 1} setPage={ newPage => ( setPaginationModel( (prev) => ({ ...prev,page: newPage -1 }) ) ) } />
            
            <Typography variant='h4' component='h4' sx={styles.pageTitle}>
                manage products - admin only
            </Typography>
                
            <DataGrid 
                rows={productsList} 
                columns={columns} 
                getRowId={ (row) => (row.ProductID) } 
                paginationMode="server" 
                rowCount={maxRows}
                paginationModel={paginationModel} 
                onPaginationModelChange={setPaginationModel} 
            />
        </Box>
    )
}
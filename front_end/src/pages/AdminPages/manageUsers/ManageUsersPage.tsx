import {Box,Button,Typography} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { FormEvent, useMemo, useState , useEffect} from "react";
import Users from "../../../interfaces/UserInterface"
import {AdminUsersActions} from "../../../utils/AdminActions/AdminUsersActions";
import { useAppDispatch } from "../../../Redux/ReduxHooks";
import { openSnackBar } from "../../../Redux/ReduxPopupSlice";
import DialogAddUser from "./DialogAddUser";
import {fetchUsers} from "./ApiCalls"
import * as styles from "./Styles"
import SearchBar from "../../../components/searchBar/SearchBar";

export default function ManageUsersPage(){

    const [usersList, setUsersList] = useState<Users[]>([])
    const [refresh, setRefresh] = useState<boolean>(false)
    const [maxRows , setMaxRows] = useState<number>(0)
    const [paginationModel, setPaginationModel ] = useState({page:0,pageSize:6})
    const [openAddDiaglog , setOpenAddDiaglog] = useState<boolean>(false)
    const [isSearching , setIsSearching] = useState<Boolean>(false)
    const [maxPage, setMaxPage] = useState<number>(1)

    const dispatch = useAppDispatch()

    useEffect(() => {

        if (isSearching) return

        const handleFetchUsers = async () => {
        
            const data = await fetchUsers(paginationModel)
            if( data!==null ){
                setUsersList(data.Users)
     
                setMaxRows( ( data.MaxPage )*( data.UsersPerPage ) )
            
            }else{

                dispatch( openSnackBar({    //open the snackbar alert - successfull
                    message: "failed to fetch the users",
                    severity: "error" ,
                }))                
                console.log("failed to fetch the users")
            }
        }

        handleFetchUsers()

    },[ paginationModel.page , refresh , isSearching ])

    const handleShowSearch = ( result: {usersList: Users[] , maxPage:number } | null  ) => {
            
        if( result !== null ){
            
            setIsSearching(true)
            setUsersList( result.usersList )
            setMaxPage( result.maxPage * paginationModel.pageSize )
        
        }else{
            setIsSearching(false)
        }
    }

    const columns = useMemo<GridColDef<Users>[]>( () => [
        {field:'UserID' , headerName: 'id' , width:50 },
        {field:'UserName' , headerName: 'user name' , width:300 },
        {field:'Permissions' , headerName: 'is admin' , width:300 , type:'boolean' ,editable:true},
        {field:'Email' , headerName: 'email' , width:300 },
        {field:'RegisterDate' , headerName: 'date first joined' , width:300, type:'dateTime' , valueGetter:( (date) => (!date) ? null : new Date(date) ) },
        {field: 'actions' , headerName: 'actions' , type:'actions' , width:200 ,sortable: false, editable: false , renderCell:( (params) => AdminUsersActions(params, setRefresh))},
    ], [] )
    

    return (
        <Box className="manage-users-page" sx={styles.pageBox}>

            <SearchBar onSubmitSearch={handleShowSearch} searchType={"users"}  page={paginationModel.page + 1} setPage={ newPage => ( setPaginationModel( (prev) => ({ ...prev,page: newPage -1 }) ) ) } />
            
            <Typography variant='h4' component='h4' sx={styles.pageTitle}>
                manage users - admin only
            </Typography>

            <Button align-self="flex-left" variant="contained" onClick={ () => setOpenAddDiaglog(true) }>ADD User</Button>
            <DialogAddUser open={openAddDiaglog} onClose={ ()=> setOpenAddDiaglog(false) } setRefresh={setRefresh} />

            <DataGrid 
                rows={usersList} 
                columns={columns} 
                getRowId={ (row) => (row.UserID) } 
                paginationMode="server" 
                rowCount={maxRows}
                paginationModel={paginationModel} 
                onPaginationModelChange={setPaginationModel} 
            />

        </Box>
    )
}
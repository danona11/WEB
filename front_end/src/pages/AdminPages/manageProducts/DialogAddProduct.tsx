import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, ToggleButton, Typography } from "@mui/material";
import DebouncedTextField from "../../../components/DebouncedTextField";
import { FormEvent, useState } from "react";
import fetchWithValidation from "../../../utils/Api/fetchWithValidation";
import { useAppDispatch } from "../../../Redux/ReduxHooks";
import { openSnackBar } from "../../../Redux/ReduxPopupSlice";
import AddDialogInterface from '../../../interfaces/DialogInterface'
import {DialogStyles} from "./Styles"
import {DialogAddUsersFields} from "./Constants"
export default function DialogAddProduct( props:AddDialogInterface ){           
      
    const [userName , setUserName] = useState<string>("")
    const [email , setEmail] = useState<string>("")
    const [password , setPassword] = useState<string>("")
    
    const dispatch = useAppDispatch()

    const handleAddProduct = async( e:FormEvent<HTMLFormElement> ) => {

        e.preventDefault()//wont reload on submit - just according to setRefresh
        try {
            const response = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/signup` , {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    UserName: userName,
                    Pmail: email,
                    Password: password,

                }),
                credentials: "include"
            })

            if (response.ok){

                props.setRefresh( old => !old )

                props.onClose
                
                dispatch( openSnackBar({    //open the snackbar alert - successfull
                    message: `user ${userName} added`,
                    severity: "success" ,
                }))
                console.log("user updated successfully")
                
                setUserName("")
                setEmail("")
                setPassword("")
            }    
            else{
                
                console.log("failed to add product")
                dispatch( openSnackBar({    //open the snackbar alert - error
                    message: "failed to add product",
                    severity: "error" ,
                }))
            }

        } catch(error) {
            console.error("Error adding product:", error)
            dispatch( openSnackBar({    //open the snackbar alert - error
                message: "failed to add product",
                severity: "error" ,
            }))
        }
    }

    return(            
        <Dialog
            open={ props.open }
            onClose={ props.onClose }  
            maxWidth="xs" 
            fullWidth       
        >
            <form onSubmit={handleAddProduct} style={DialogStyles.formStyle}>
                <DialogTitle>update user in the database</DialogTitle>
                
                <br/>

                <DialogContent sx={DialogStyles.dialogContentSx}>                        
                    <DebouncedTextField label={DialogAddUsersFields.userName.label} type={DialogAddUsersFields.userName.type}   setValue={setUserName }/>
                    
                    <DebouncedTextField label={DialogAddUsersFields.email.label}    type={DialogAddUsersFields.email.type}      setValue={ setEmail }/>
                    
                    <DebouncedTextField label={DialogAddUsersFields.password.label} type={DialogAddUsersFields.password.type}   setValue={ setPassword }/>
                    
                </DialogContent>

                <DialogActions>
                    <Button type="submit" color="success" variant="contained">
                        ADD
                    </Button>

                    <Button onClick={ props.onClose } color="error" variant="contained">
                        CANCEL
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    )
}
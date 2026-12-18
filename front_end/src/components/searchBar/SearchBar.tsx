import DebouncedTextField from "../DebouncedTextField";
import { SetStateAction, useEffect, useState } from "react"
import { CallGetProductByIdAPI } from "./ApiCalls/SearchProductByIdAPI";
import { CallGetProductsByNameAPI } from "./ApiCalls/SearchProductsByNameAPI";
import { CallGetUserByIdAPI } from "./ApiCalls/SearchUserByIdAPI";
import { CallGetUsersByNameAPI } from "./ApiCalls/SearchUsersByNameAPI";
import {SearchBarInput} from "../../interfaces/SearchbarInput";

export default function SearchBar( { onSubmitSearch , searchType , page , setPage }:SearchBarInput )
{

    const [ searchInoput , setSearchInput ] = useState<string>("")

    useEffect(() => {   //back to page1 only when the search text changes, not when search is selected
        setPage(1)
    }, [ searchInoput ])
    
    useEffect(() =>{
        
        const callSearch = async() =>{

            if ( !searchType )  return
            
            const cleaned = searchInoput.trim()
            if (cleaned === "") {

                onSubmitSearch(null)
                return
            }

            const searchIsID = Number(cleaned)

            if ( isNaN( searchIsID ) ){     //if the search is by name(string)

                if ( searchType === "products" ) {
                    const call = await CallGetProductsByNameAPI( cleaned , page )
                    onSubmitSearch(call)
                } else {
                    const call = await CallGetUsersByNameAPI( cleaned , page )
                    onSubmitSearch(call)
                }
            }else{                               //the search is by id(int)

                if( searchIsID > 0 ){

                    if( searchType === "products" ){

                        const call =  await CallGetProductByIdAPI( searchIsID )
                        onSubmitSearch( {prodsList:call , maxPage:1} )

                    }else{
                        const call = await CallGetUserByIdAPI( searchIsID )
                        onSubmitSearch( {usersList:call , maxPage:1} )
                    }
                    
                }else{
                    ( searchType === "products" ) ? onSubmitSearch( { prodsList: [] , maxPage: 1 } ) : onSubmitSearch( { usersList: [] , maxPage: 1 } )
                }
            }
        }
        
        callSearch()

    } , [ searchInoput , page , searchType ] )//every time the debounced text field chooses to refresh- fetch the products matching the search

    return(

        <DebouncedTextField
            label="🔍 search..."
            type="text"
            setValue={setSearchInput}
        />
    )
}
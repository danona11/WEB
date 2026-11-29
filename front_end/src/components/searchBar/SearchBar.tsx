import DebouncedTextField from "../DebouncedTextField";
import { useEffect, useState } from "react"
import { CallGetProductByIdAPI } from "./ApiCalls/ProductByIdAPI";
import { CallGetProductsByNameAPI } from "./ApiCalls/ProductsByNameAPI";
import SearchInputInterface from "../../interfaces/SearchbarInputInterface";

export default function SearchBar( { onSubmitSearch , page , setPage }:SearchInputInterface )
    {

    const [ searchInoput , setSearchInput ] = useState<string>("")
    
    const handleNewSearch = ( newSearch:string ) => {
        setSearchInput(newSearch)

        setPage(1)//reset the page back to the initial search
    }

    useEffect(() =>{
        
        const callSearchProduct = async() =>{

            const cleaned = searchInoput.trim()
            if (cleaned === "") {

                onSubmitSearch(null)
                return
            }

            const searchIsID = Number(cleaned)

           if ( isNaN( searchIsID ) ){     //if the search is by name(string)

                const call = await CallGetProductsByNameAPI( cleaned , page )
                onSubmitSearch( call )

            }else{                               //the search is by id(int)

                if( searchIsID > 0 ){

                    const call = await CallGetProductByIdAPI( searchIsID )
                    onSubmitSearch({ prodsList: call, maxPage: 1 })
                
                }else{
                    onSubmitSearch( { prodsList: [] , maxPage: 1 } )
                }
            }
        }
        callSearchProduct()

    } , [ searchInoput , page ] )//every time the debounced text field chooses to refresh- fetch the products matching the search

    return(

        <DebouncedTextField
            label="🔍 search..."
            type="text"
            setValue={setSearchInput}
        />

    )
    
}
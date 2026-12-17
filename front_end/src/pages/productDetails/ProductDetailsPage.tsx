import { useEffect, useState } from "react"
import CartItem from "../../interfaces/CartItemInterface"
import { useAppDispatch } from "../../Redux/ReduxHooks"
import { useParams } from "react-router-dom"
import { Typography } from "@mui/material"
import { fetchProductDetails } from "./callGetProductDetailsAPI"
import Product from "../../interfaces/ProductInterface"

export default function ProductDetailsPage() {

    const { id } = useParams<{ id: string | undefined }>()
    const [product, setProduct] = useState<Product | null>(null)

    useEffect(() => {
        
        const fetchProduct = async () => {

            if(!id)    return

            const data = await fetchProductDetails(id)
            setProduct(data)
        }

        fetchProduct()
    }, [id])

    return (
        <>
            <Typography variant="h4" component="h1" sx={{ marginBottom: '20px' }}>
                Product Details Page - Product ID: {id}
            </Typography>

        </>
    )

}
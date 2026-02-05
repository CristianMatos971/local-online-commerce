import { useState, useEffect } from "react";
import type { Product } from "../../types/Product";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    productToEdit?: Product | null;
    onSuccess: () => void; // Prop to refresh the list after save
};

export function ProductFormModal({ isOpen, onClose, productToEdit, onSuccess }: Props) {
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [stock, setStock] = useState("1");

    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Populate fields when editing or reset when creating
    useEffect(() => {
        if (productToEdit) {
            setName(productToEdit.name);
            setPrice(productToEdit.price.toString());
            setDescription(productToEdit.description);
            setCategory(productToEdit.category || "");
            setStock(productToEdit.stock.toString());
            // TODO: setPreviews([productToEdit.imageUrl]) for existing images
        } else {
            resetForm();
        }
    }, [productToEdit, isOpen]);

    const resetForm = () => {
        setName(""); setPrice(""); setDescription(""); setCategory(""); setStock("1");
        setSelectedFiles([]);
        setPreviews([]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("price", price);
        formData.append("description", description);
        formData.append("category", category);
        formData.append("stock", stock);
        selectedFiles.forEach(file => formData.append("files", file));

        try {
            if (productToEdit) {
                // Update existing
                await adminService.updateProduct(productToEdit.id, formData);
                toast.success("Produto atualizado com sucesso!");
            } else {
                // Create new
                await adminService.createProduct(formData);
                toast.success("Produto criado com sucesso!");
            }

            onSuccess(); // Trigger refresh on AdminPage
            onClose();   // Close modal
        } catch (error) {
            toast.error("Erro ao adicionar produto. Cheque sua conexão com a internet.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);

            // Limit selection (e.g., max 5 images)
            if (selectedFiles.length + filesArray.length > 10) {
                alert("You can upload a maximum of 5 images.");
                return;
            }

            const newFiles = [...selectedFiles, ...filesArray];
            setSelectedFiles(newFiles);

            const newPreviews = filesArray.map(file => URL.createObjectURL(file));
            setPreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removeImage = (index: number) => {
        const updatedFiles = selectedFiles.filter((_, i) => i !== index);
        const updatedPreviews = previews.filter((_, i) => i !== index);

        // Revoke URL to free memory
        URL.revokeObjectURL(previews[index]);

        setSelectedFiles(updatedFiles);
        setPreviews(updatedPreviews);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
                <header className="p-6 border-b flex justify-between items-center bg-slate-50">
                    <h3 className="text-xl font-bold text-slate-800">
                        {productToEdit ? "Edit Product" : "New Product"}
                    </h3>
                    <button onClick={onClose} disabled={isSubmitting} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
                </header>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                    {/* Basic Info */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                        <input value={name} onChange={e => setName(e.target.value)} required
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Categoria (Opcional)</label>
                            <input value={category} onChange={e => setCategory(e.target.value)}
                                className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="e.g. Electronics" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Estoque (Min. 1)</label>
                            <input type="number" min="1" value={stock} onChange={e => setStock(e.target.value)} required
                                className="w-full border rounded-lg px-3 py-2 outline-none" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Preço (R$)</label>
                            <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required
                                className="w-full border rounded-lg px-3 py-2 outline-none" />
                        </div>


                        {/* Image Input Section */}
                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-slate-700">
                                Imagens do Produto (JPG, PNG) - Primeira imagem será a capa
                            </label>

                            <div className="flex flex-wrap gap-2">
                                {/* Previews List */}
                                {previews.map((src, index) => (
                                    <div key={index} className="relative w-20 h-20 rounded-lg border overflow-hidden group">
                                        <img src={src} alt="Preview" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-0 right-0 bg-red-500 text-white w-5 h-5 text-xs flex items-center justify-center rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            &times;
                                        </button>
                                        {index === 0 && (
                                            <span className="absolute bottom-0 left-0 right-0 bg-blue-600 text-white text-[10px] text-center py-0.5">
                                                Cover
                                            </span>
                                        )}
                                    </div>
                                ))}

                                {/* Add More Button Styled as an Input */}
                                <label className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                                    <span className="text-2xl text-slate-400">+</span>
                                    <span className="text-[10px] text-slate-400">Add</span>
                                    <input
                                        type="file"
                                        multiple
                                        accept=".jpg,.jpeg,.png"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
                            className="w-full border rounded-lg px-3 py-2 outline-none resize-none" />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="flex-1 py-2 border rounded-lg font-medium hover:bg-slate-50 transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:bg-blue-400"
                        >
                            {isSubmitting ? "Saving..." : "Save Product"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
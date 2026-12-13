import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Plus,
  Trash2,
  Upload,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  CheckCircle2,
  Layers,
  Film,
  Play
} from 'lucide-react';
import { apiClient } from '../../lib/apiClient';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import {
  normalizeSize,
  isValidSize,
  filterValidSizes,
  STANDARD_QUICK_SIZES
} from '../../utils/sizeValidator';
import {
  validateColorInput,
  normalizeColor,
  getSwatchCss,
  filterValidColors,
  POPULAR_FASHION_COLORS,
  isPresetColor,
  normalizePresetColors
} from '../../utils/colorValidator';
import RichDescriptionEditor from './RichDescriptionEditor';
import ProductFilterPicker from './ProductFilterPicker';
import { newArrivalToOption, NEW_ARRIVAL_DAYS } from '../../utils/newArrival';
import { readProductFilters, buildFilterPayload } from '../../constants/productFilters';
import { fetchRecommendationStatus } from '../../constants/recommendations';
import { richTextToProductDetails, productDetailsToRichText, hasVisibleRichText } from '../../utils/productDetailsContent';
import { uploadVideoDirect } from '../../lib/directVideoUpload';
import ColorWiseImages from './ColorWiseImages';
import ReferenceProductsPicker from './ReferenceProductsPicker';


const DEFAULT_ADDITIONAL_INFO_TEMPLATE = [
  { label: 'Fabric', value: 'Embroidered fabric with sequin detailing' },
  { label: 'Skirt hem', value: 'Hand-finished potli trim' },
  { label: 'Closure', value: 'Adjustable tie-back (top), side zip on left of skirt' },
  { label: 'Lining', value: 'Fully lined (top and skirt)' },
  { label: 'Top', value: 'Lightly Padded' }
];

const createEmptyProductForm = () => ({
  shopFilters: readProductFilters(null),
  new_arrival_option: 'auto',
  name: '',
  category_id: '',
  subCategory: '',
  shortDescription: '',
  description: '',
  fullDescription: '',
  nameOptions: [''],
  productDetailsText: '',
  originalPrice: '',
  discountPercent: '',
  price: '',
  stockQuantity: '',
  sizeStock: {},
  active: true,
  promoted: false,
  is_recommended: true,
  sizes: [],
  colors: [],
  specifications: [],
  careInstructions: '',
  images: [],
  video_url: ''
});

const buildFormFromSourceProduct = (src) => {
  if (!src) return createEmptyProductForm();

  const origPrice = src.originalPrice ?? src.originalprice ?? src.sale_price ?? src.price ?? '';
  const currPrice = src.price ?? '';
  const origNum = parseFloat(origPrice);
  const currNum = parseFloat(currPrice);
  const calcDiscount = (!isNaN(origNum) && !isNaN(currNum) && origNum > currNum && origNum > 0)
    ? Math.round(((origNum - currNum) / origNum) * 100)
    : (src.discount ?? src.discountPercent ?? 0);

  let specPairs = [];
  if (Array.isArray(src.specifications) && src.specifications.length > 0) {
    specPairs = src.specifications.map((s) => ({
      label: s.label || s.title || '',
      value: s.value || ''
    }));
  }

  let nameOpts = src.nameOptions || src.name_options || [];
  if (typeof nameOpts === 'string') {
    try { nameOpts = JSON.parse(nameOpts); } catch { nameOpts = []; }
  }
  if (!Array.isArray(nameOpts) || nameOpts.length === 0) nameOpts = [''];

  let prodDetails = src.productDetails || src.product_details || [];
  if (typeof prodDetails === 'string') {
    try { prodDetails = JSON.parse(prodDetails); } catch { prodDetails = []; }
  }
  if (!Array.isArray(prodDetails)) prodDetails = [];

  const validSizes = Array.isArray(src.sizes) && src.sizes.length > 0
    ? filterValidSizes(src.sizes)
    : [];
  const rawSizeStock = (src.sizeStock || src.size_stock || {});
  const normalizedSizeStock = {};
  validSizes.forEach((sz) => {
    if (rawSizeStock[sz] !== undefined) {
      normalizedSizeStock[sz] = Math.max(0, parseInt(rawSizeStock[sz], 10) || 0);
    } else {
      const found = Object.keys(rawSizeStock).find((k) => k.trim().toUpperCase() === sz.toUpperCase());
      normalizedSizeStock[sz] = found !== undefined ? Math.max(0, parseInt(rawSizeStock[found], 10) || 0) : 0;
    }
  });
  const totalStock = Object.keys(normalizedSizeStock).length > 0
    ? Object.values(normalizedSizeStock).reduce((acc, v) => acc + v, 0)
    : (Number(src.stockQuantity ?? src.quantity ?? src.stock) || 0);

  const validColors = Array.isArray(src.colors) && src.colors.length > 0
    ? normalizePresetColors(filterValidColors(src.colors))
    : [];

  const rawImages = Array.isArray(src.images) && src.images.length > 0
    ? src.images.filter((img) => typeof img === 'string' && img.trim().length > 0)
    : (src.image ? [src.image] : []);

  const baseName = (src.name || src.title || '').trim();

  return {
    shopFilters: readProductFilters(src),
    new_arrival_option: newArrivalToOption(src.new_arrival),
    name: baseName ? `${baseName} (Copy)` : '',
    category_id: src.categoryId || src.category_id || '',
    subCategory: src.subCategory || src.subcategory_name || '',
    shortDescription: src.shortDescription || src.shortdescription || '',
    description: src.fullDescription || src.full_description || src.fulldescription || src.description || '',
    fullDescription: src.fullDescription || src.full_description || src.fulldescription || src.description || '',
    nameOptions: nameOpts,
    productDetailsText: productDetailsToRichText(prodDetails, src.specifications),
    originalPrice: origPrice,
    discountPercent: calcDiscount,
    price: currPrice,
    stockQuantity: totalStock,
    sizeStock: normalizedSizeStock,
    active: true,
    promoted: Boolean(src.promoted || src.is_featured),
    is_recommended: Boolean(src.is_recommended || src.isRecommended),
    sizes: validSizes,
    colors: validColors,
    specifications: specPairs,
    careInstructions: src.careInstructions || src.care_instructions || '',
    images: rawImages,
    video_url: src.video_url || src.videoUrl || src.video || ''
  };
};

export const AddProductModal = ({ isOpen, onClose, onProductCreated, initialProduct = null }) => {
  useModalScrollLock(isOpen, onClose);

  const imagesRef = useRef(null);

  // Form State initialized empty/default
  // Live status of the home page "Recommended for you" section (minimum product count)
  const [recommendationStatus, setRecommendationStatus] = useState(null);
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchRecommendationStatus().then((st) => { if (active) setRecommendationStatus(st); }).catch(() => {});
    return () => { active = false; };
  }, [isOpen]);
  const [formData, setFormData] = useState(createEmptyProductForm);

const DEFAULT_CATEGORIES = [
  { id: 1, category_id: 1, name: 'CORSET TOPS' },
  { id: 2, category_id: 2, name: 'CO-ORD SETS' },
  { id: 3, category_id: 3, name: 'KURTI' },
  { id: 4, category_id: 4, name: 'PARTY WEAR' }
];

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);

  const [errors, setErrors] = useState({});
  const [creating, setCreating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [colorImages, setColorImages] = useState([]);
  const [referenceProducts, setReferenceProducts] = useState([]);

  useEffect(() => {
    if (!isOpen) {
      setFormData(createEmptyProductForm());
      setColorImages([]);
      setReferenceProducts([]);
      setErrors({});
      setSubmitError(null);
      return;
    }

    if (initialProduct) {
      setFormData(buildFormFromSourceProduct(initialProduct));
      const srcColorImages = Array.isArray(initialProduct.colorImages)
        ? initialProduct.colorImages
        : (Array.isArray(initialProduct.color_images) ? initialProduct.color_images : []);
      setColorImages(srcColorImages.map((ci) => ({
        ...ci,
        images: Array.isArray(ci.images) ? [...ci.images] : [],
        sizeStock: ci.sizeStock ? { ...ci.sizeStock } : {}
      })));
      const srcRefs = Array.isArray(initialProduct.referenceProducts)
        ? initialProduct.referenceProducts
        : (Array.isArray(initialProduct.reference_products) ? initialProduct.reference_products : []);
      setReferenceProducts(srcRefs.filter((r) => String(r?.id) !== String(initialProduct.id)));
      setErrors({});
      setSubmitError(null);
    } else {
      setFormData(createEmptyProductForm());
      setColorImages([]);
      setReferenceProducts([]);
      setErrors({});
      setSubmitError(null);
    }
  }, [isOpen, initialProduct]);

  // Size, Color, Image & Video URL input buffers
  const [sizeInput, setSizeInput] = useState('');
  const [sizeError, setSizeError] = useState(null);
  const [colorInput, setColorInput] = useState('');
  const [colorError, setColorError] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [showVideoUrlInput, setShowVideoUrlInput] = useState(false);

  // Fetch categories on open
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await apiClient('/api/categories');
        const list = Array.isArray(res) ? res : (res?.data || []);

        setCategories(list.length > 0 ? list : DEFAULT_CATEGORIES);

        setCategories(list);

      } catch (err) {
        console.error('Failed to load categories in Add modal:', err);
      }
    };
    fetchCats();
  }, []);

  // Validation handler
  const validateField = (field, value) => {
    let err = '';
    if (field === 'name') {
      if (!value || !value.trim()) err = 'Product Name is required';
    } else if (field === 'category_id') {
      if (!value) err = 'Category selection is required';
    } else if (field === 'price') {
      if (value === '' || value === null || isNaN(value) || Number(value) < 0) {
        err = 'Valid current price is required';
      }
    } else if (field === 'images') {
      const list = Array.isArray(value) ? value.filter(img => typeof img === 'string' && img.trim().length > 0) : [];
      if (list.length === 0) {
        err = 'At least 1 product image is required to create a product';
      }
    }
    setErrors(prev => ({ ...prev, [field]: err }));
    return !err;
  };

  const handleBlur = (field) => {
    validateField(field, formData[field]);
  };

  // Price & Discount auto-calculation logic
  const handleOriginalPriceChange = (e) => {
    const orig = parseFloat(e.target.value) || 0;
    const disc = parseFloat(formData.discountPercent) || 0;
    const calcPrice = disc > 0 ? Math.round(orig * (1 - disc / 100)) : orig;
    setFormData(prev => ({
      ...prev,
      originalPrice: e.target.value,
      price: calcPrice > 0 ? calcPrice : (prev.price || '')
    }));
    if (calcPrice > 0) validateField('price', calcPrice);
  };

  const handleDiscountChange = (e) => {
    const discVal = e.target.value;
    const disc = Math.min(100, Math.max(0, parseFloat(discVal) || 0));
    const orig = parseFloat(formData.originalPrice) || 0;
    const calcPrice = orig > 0 ? Math.round(orig * (1 - disc / 100)) : formData.price;
    setFormData(prev => ({
      ...prev,
      discountPercent: discVal,
      price: calcPrice > 0 ? calcPrice : prev.price
    }));
    if (calcPrice > 0) validateField('price', calcPrice);
  };

  const handlePriceChange = (e) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, price: val }));
    validateField('price', val);
  };

  // Size tag handlers
  const handleAddSize = (e) => {
    if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ',') return;
    if (e) e.preventDefault();

    const raw = sizeInput.trim();
    if (!raw) return;

    const normalized = normalizeSize(raw);
    if (!isValidSize(normalized)) {
      setSizeError(`"${raw}" is not a recognized size. Please use standard apparel sizes (e.g. XS, S, M, L, XL, XXL, FREE SIZE or 26, 28, 30).`);
      return;
    }

    if (formData.sizes.includes(normalized)) {
      setSizeError(`Size "${normalized}" is already added.`);
      return;
    }

    setFormData(prev => {
      const nextSizes = [...prev.sizes, normalized];
      const nextSizeStock = { ...(prev.sizeStock || {}), [normalized]: 0 };
      const newTotal = Object.values(nextSizeStock).reduce((acc, v) => acc + (Math.max(0, parseInt(v, 10)) || 0), 0);
      return {
        ...prev,
        sizes: nextSizes,
        sizeStock: nextSizeStock,
        stockQuantity: newTotal > 0 ? newTotal : prev.stockQuantity
      };
    });
    setSizeInput('');
    setSizeError(null);
  };

  const handleTogglePresetSize = (sz) => {
    setSizeError(null);
    if (formData.sizes.includes(sz)) {
      handleRemoveSize(sz);
    } else {
      setFormData(prev => {
        const nextSizes = [...prev.sizes, sz];
        const nextSizeStock = { ...(prev.sizeStock || {}), [sz]: 0 };
        const newTotal = Object.values(nextSizeStock).reduce((acc, v) => acc + (Math.max(0, parseInt(v, 10)) || 0), 0);
        return {
          ...prev,
          sizes: nextSizes,
          sizeStock: nextSizeStock,
          stockQuantity: newTotal > 0 ? newTotal : prev.stockQuantity
        };
      });
    }
  };

  const handleRemoveSize = (sizeToRemove) => {
    setFormData(prev => {
      const nextSizes = prev.sizes.filter(s => s !== sizeToRemove);
      const nextSizeStock = { ...(prev.sizeStock || {}) };
      delete nextSizeStock[sizeToRemove];
      const newTotal = Object.values(nextSizeStock).reduce((acc, v) => acc + (Math.max(0, parseInt(v, 10)) || 0), 0);
      return {
        ...prev,
        sizes: nextSizes,
        sizeStock: nextSizeStock,
        stockQuantity: newTotal
      };
    });
    setSizeError(null);
  };

  // Color tag & preset handlers
  const handleTogglePresetColor = (colorName) => {
    // A preset may be stored by name or by its HEX code (#111111 = Black): match and remove both
    const preset = POPULAR_FASHION_COLORS.find(p => p.name.toLowerCase() === colorName.toLowerCase());
    const matches = (c) => (preset ? isPresetColor(c, preset) : c.toLowerCase() === colorName.toLowerCase());
    const isSelected = formData.colors.some(matches);
    if (isSelected) {
      const removedColor = formData.colors.find(matches) || colorName;
      const hasImages = (colorImages || []).some(ci => {
        const match = (ci.color || '').trim().toLowerCase() === removedColor.trim().toLowerCase() ||
                      (preset && ci.color.toLowerCase() === preset.name.toLowerCase());
        return match && Array.isArray(ci.images) && ci.images.length > 0;
      });
      if (hasImages) {
        const ok = window.confirm(`The color "${preset ? preset.name : colorName}" has colour-wise images. Removing this color will also remove its images. Are you sure?`);
        if (!ok) return;
      }
      setFormData(prev => ({
        ...prev,
        colors: prev.colors.filter(c => !matches(c))
      }));
      setColorImages(prev => prev.filter(ci => {
        const m = (ci.color || '').trim().toLowerCase() === removedColor.trim().toLowerCase() ||
                  (preset && ci.color.toLowerCase() === preset.name.toLowerCase());
        return !m;
      }));
    } else {
      const result = validateColorInput(colorName, formData.colors);
      if (result.valid) {
        setFormData(prev => ({
          ...prev,
          colors: [...prev.colors, result.normalized]
        }));
      }
    }
    setColorError(null);
  };

  const handleAddColor = (e) => {
    if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ',') return;
    if (e) e.preventDefault();
    const raw = colorInput.trim();
    if (!raw) return;

    const result = validateColorInput(raw, formData.colors);
    if (!result.valid) {
      setColorError(result.error);
      return;
    }

    setFormData(prev => ({ ...prev, colors: [...prev.colors, result.normalized] }));
    setColorInput('');
    setColorError(null);
  };

  const handleRemoveColor = (colorToRemove) => {
    const hasImages = (colorImages || []).some(ci => {
      const match = (ci.color || '').trim().toLowerCase() === colorToRemove.trim().toLowerCase();
      return match && Array.isArray(ci.images) && ci.images.length > 0;
    });
    if (hasImages) {
      const ok = window.confirm(`The color "${colorToRemove}" has colour-wise images. Removing this color will also remove its images. Are you sure?`);
      if (!ok) return;
    }
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.filter(c => c !== colorToRemove)
    }));
    setColorImages(prev => prev.filter(ci => (ci.color || '').trim().toLowerCase() !== colorToRemove.trim().toLowerCase()));
    setColorError(null);
  };

  // Name Options Handlers
  const handleAddNameOption = () => {
    setFormData(prev => ({ ...prev, nameOptions: [...prev.nameOptions, ''] }));
  };

  const handleNameOptionChange = (index, value) => {
    setFormData(prev => {
      const updated = [...prev.nameOptions];
      updated[index] = value;
      return { ...prev, nameOptions: updated };
    });
  };

  const handleRemoveNameOption = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      nameOptions: prev.nameOptions.filter((_, idx) => idx !== indexToRemove)
    }));
  };


  // Specification / Additional Information Key-Value Pair Handlers
  const handleAddSpecification = () => {
    setFormData(prev => ({
      ...prev,
      specifications: [...prev.specifications, { label: '', value: '' }]
    }));
  };

  const handleSpecChange = (index, key, val) => {
    setFormData(prev => {
      const updated = [...prev.specifications];
      updated[index] = { ...updated[index], [key]: val };
      return { ...prev, specifications: updated };
    });
  };

  const handleRemoveSpecification = (index) => {
    setFormData(prev => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index)
    }));
  };

  const handleLoadAdditionalInfoTemplate = () => {
    setFormData(prev => ({
      ...prev,
      specifications: DEFAULT_ADDITIONAL_INFO_TEMPLATE.map(row => ({ ...row }))
    }));
  };

  const handleClearAdditionalInfo = () => {
    setFormData(prev => ({
      ...prev,
      specifications: []
    }));
  };

  // Image Upload / Removal Handlers
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (formData.images.length >= 5) {
      setSubmitError('Maximum 5 images allowed per product.');
      return;
    }

    setUploadingImage(true);
    setSubmitError(null);

    try {
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('image', file);
      uploadData.append('folder', 'products');

      const API_BASE = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');
      const token = localStorage.getItem('urvaah_token');

      const res = await fetch(`${API_BASE}/api/upload/upload-image`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: uploadData
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Image upload failed');
      }

      const uploadedUrl = data.url || data.data?.url || data.filePath;
      if (uploadedUrl) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, uploadedUrl]
        }));
        setErrors(prev => ({ ...prev, images: '' }));
        setSubmitError(null);
      } else {
        throw new Error('No image URL returned from server.');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setSubmitError(err.message || 'Image upload failed. Please try again or provide a direct URL.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (url.startsWith('blob:') || url.startsWith('data:')) {
      setSubmitError('Blob or Data URLs cannot be saved. Please enter a valid HTTP/HTTPS image URL.');
      return;
    }
    if (!/^https?:\/\/.+/i.test(url)) {
      setSubmitError('Please enter a valid HTTP/HTTPS image URL.');
      return;
    }
    if (formData.images.length >= 5) {
      setSubmitError('Maximum 5 images allowed per product.');
      return;
    }
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, url]
    }));
    setImageUrlInput('');
    setShowUrlInput(false);
    setSubmitError(null);
    setErrors(prev => ({ ...prev, images: '' }));
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData(prev => {
      const nextImages = prev.images.filter((_, idx) => idx !== indexToRemove);
      if (nextImages.length === 0) {
        setErrors(errs => ({ ...errs, images: 'At least 1 product image is required to create a product' }));
      }
      return {
        ...prev,
        images: nextImages
      };
    });
  };

  // Video Upload Handlers (Only 1 video allowed)
  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setSubmitError('Please select a valid video file (e.g. MP4, WebM, MOV).');
      return;
    }

    setUploadingVideo(true);
    setSubmitError(null);

    try {
      const uploadedUrl = await uploadVideoDirect(file, 'products/videos');
      setFormData(prev => ({ ...prev, video_url: uploadedUrl }));
      setSubmitError(null);
    } catch (err) {
      console.error('Video upload failed:', err);
      setSubmitError(err.message || 'Video upload failed. Please try again or provide a direct video URL.');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleAddVideoUrl = () => {
    const url = videoUrlInput.trim();
    if (!url) return;
    if (url.startsWith('blob:') || url.startsWith('data:')) {
      setSubmitError('Blob or Data URLs cannot be saved. Please enter a valid HTTP/HTTPS video URL.');
      return;
    }
    if (!/^https?:\/\/.+/i.test(url)) {
      setSubmitError('Please enter a valid HTTP/HTTPS video URL.');
      return;
    }
    setFormData(prev => ({ ...prev, video_url: url }));
    setVideoUrlInput('');
    setShowVideoUrlInput(false);
    setSubmitError(null);
  };

  const handleRemoveVideo = () => {
    setFormData(prev => ({ ...prev, video_url: '' }));
  };

  // Submit / Create Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const isNameValid = validateField('name', formData.name);
    const isCategoryValid = validateField('category_id', formData.category_id);
    const isPriceValid = validateField('price', formData.price);
    const isImagesValid = validateField('images', formData.images);

    if (!isNameValid || !isCategoryValid || !isPriceValid || !isImagesValid) {
      if (!isImagesValid && isNameValid && isCategoryValid && isPriceValid) {
        setSubmitError('At least 1 product image is required to create a product.');
        imagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        setSubmitError('Please fill in all required fields and upload at least 1 product image.');
      }
      return;
    }

    const hasBlob = formData.images.some(img => typeof img === 'string' && img.startsWith('blob:'));
    if (hasBlob) {
      setSubmitError('Temporary browser blob URLs cannot be saved. Please re-upload your images.');
      return;
    }

    // If user has a pending color in the input field, validate and commit it
    let currentColors = [...formData.colors];
    if (colorInput.trim()) {
      const check = validateColorInput(colorInput.trim(), currentColors);
      if (!check.valid) {
        setColorError(check.error);
        setSubmitError(`Invalid color: ${check.error}`);
        return;
      }
      currentColors.push(check.normalized);
      setFormData(prev => ({ ...prev, colors: currentColors }));
      setColorInput('');
      setColorError(null);
    }

    setCreating(true);
    setSubmitError(null);

    try {
      // Filter out empty specifications, name options, and product details
      const validSpecs = formData.specifications.filter(s => s.label.trim() || s.value.trim());
      const validNameOptions = formData.nameOptions.map(n => n.trim()).filter(Boolean);
      const validProductDetails = richTextToProductDetails(formData.productDetailsText);
      const validCareInstructions = hasVisibleRichText(formData.careInstructions) ? String(formData.careInstructions).trim() : '';

      const payload = {
        title: formData.name.trim(),
        ...(formData.shopFilters ? buildFilterPayload(formData.shopFilters) : {}),
        new_arrival: formData.new_arrival_option || 'auto',
        productname: formData.name.trim(),
        category_id: formData.category_id,
        subcategory_name: formData.subCategory,
        shortDescription: formData.shortDescription.trim(),
        short_description: formData.shortDescription.trim(),
        description: (formData.fullDescription || formData.description || '').trim(),
        fullDescription: (formData.fullDescription || formData.description || '').trim(),
        full_description: (formData.fullDescription || formData.description || '').trim(),
        nameOptions: validNameOptions,
        name_options: validNameOptions,
        // Product Details are independent of Additional Information (specifications)
        productDetails: validProductDetails,
        product_details: validProductDetails,
        originalPrice: Number(formData.originalPrice) || Number(formData.price),
        originalprice: Number(formData.originalPrice) || Number(formData.price),
        discountPercent: Number(formData.discountPercent) || 0,
        discount: Number(formData.discountPercent) || 0,
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity) || 0,
        stock_quantity: Number(formData.stockQuantity) || 0,
        quantity: Number(formData.stockQuantity) || 0,
        sizeStock: formData.sizeStock || {},
        size_stock: formData.sizeStock || {},
        instock: Number(formData.stockQuantity) > 0,
        active: formData.active,
        is_active: formData.active,
        promoted: formData.promoted,
        is_recommended: formData.is_recommended,
        isRecommended: formData.is_recommended,
        sizes: filterValidSizes(formData.sizes).length > 0 ? filterValidSizes(formData.sizes) : ['XS', 'S', 'M', 'L'],
        colors: filterValidColors(currentColors).length > 0 ? filterValidColors(currentColors) : ['Default'],
        specifications: validSpecs,
        additionalInfo: validSpecs,
        additional_info: validSpecs,
        careInstructions: validCareInstructions,
        care_instructions: validCareInstructions,
        images: formData.images,
        image: formData.images[0] || '',
        video_url: formData.video_url || '',
        videoUrl: formData.video_url || '',
        colorImages: colorImages,
        color_images: colorImages,
        referenceProductIds: referenceProducts.map((p) => p.id)
      };

      const res = await apiClient('/api/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res?.success || res?.data) {
        setReferenceProducts([]);
        onProductCreated(res.data || payload);
        onClose();
      } else {
        throw new Error(res?.message || 'Failed to create product');
      }
    } catch (err) {
      console.error('Failed to create product:', err);
      setSubmitError(err.message || 'Failed to create new product. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200 font-admin overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget && !creating) {
          onClose();
        }
      }}
      onWheel={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation();
        }
      }}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[88vh] border border-neutral-200 overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/90 shrink-0">

          <div>
            <h2 className="text-lg font-bold font-admin text-brand-dark">
              {initialProduct ? 'Copy Product' : 'Add Product'}
            </h2>
            <p className="text-xs text-neutral-500 font-admin">
              {initialProduct
                ? `Creating a new product from "${initialProduct.name || initialProduct.title || 'selected item'}". Review details before saving.`
                : 'Create a new luxury item in your House of Urvaah catalog.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:text-brand-dark hover:bg-neutral-200/60 transition-colors"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          <form id="add-product-form" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Submit / General Error Banner */}
            {submitError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span className="flex-1 font-medium">{submitError}</span>
              </div>
            )}

            {/* 1. Product Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                Product Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, name: e.target.value }));
                  validateField('name', e.target.value);
                }}
                onBlur={() => handleBlur('name')}
                placeholder="e.g. Silk Anarkali Kurta"
                className={`w-full px-3.5 py-2.5 bg-neutral-50 border rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:bg-white focus:ring-1 transition-all ${
                  errors.name ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/30' : 'border-neutral-200 focus:ring-brand-dark'
                }`}
              />
              {errors.name && <p className="text-[11px] text-rose-600 font-medium">{errors.name}</p>}
            </div>

            {/* 2. Category */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, category_id: e.target.value }));
                  validateField('category_id', e.target.value);
                }}
                onBlur={() => handleBlur('category_id')}
                className={`w-full px-3.5 py-2.5 bg-neutral-50 border rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:bg-white focus:ring-1 transition-all ${
                  errors.category_id ? 'border-rose-400 focus:ring-rose-400' : 'border-neutral-200 focus:ring-brand-dark'
                }`}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.category_id || cat.id} value={cat.category_id || cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && <p className="text-[11px] text-rose-600 font-medium">{errors.category_id}</p>}
            </div>

            {/* Shop Filters: storefront collection filters this product appears under */}
            <ProductFilterPicker
              value={formData.shopFilters}
              onChange={(shopFilters) => setFormData(prev => ({ ...prev, shopFilters }))}
            />

            {/* New Arrivals placement */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-xl border border-neutral-200/80 bg-neutral-50/60">
              <div>
                <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">New Arrivals</label>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Automatic shows the product in New Arrivals for {Math.round(NEW_ARRIVAL_DAYS / 30)} months after it is created, newest first.
                </p>
              </div>
              <select
                value={formData.new_arrival_option || 'auto'}
                onChange={(e) => setFormData(prev => ({ ...prev, new_arrival_option: e.target.value }))}
                className="px-3 py-2 bg-white border border-neutral-300 rounded-lg text-xs font-semibold text-neutral-800 focus:outline-none focus:border-black cursor-pointer"
              >
                <option value="auto">Automatic (3 months)</option>
                <option value="always">Always show</option>
                <option value="hide">Don't show</option>
              </select>
            </div>

            {/* 3. Short Description */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                Short Description
              </label>
              <input
                type="text"
                value={formData.shortDescription}
                onChange={(e) => setFormData(prev => ({ ...prev, shortDescription: e.target.value }))}
                placeholder="Brief summary"
                className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:bg-white focus:ring-1 focus:ring-brand-dark transition-all"
              />
            </div>

            {/* 4. Full Description with Rich Formatting Toolbar */}
            <div className="space-y-1.5">
              <RichDescriptionEditor
                value={formData.fullDescription || formData.description}
                onChange={(val) => setFormData(prev => ({ ...prev, fullDescription: val, description: val }))}
                placeholder="Comprehensive product story, artisan detailing, styling ideas, and garment drape overview..."
                title="FULL DESCRIPTION"
                badgeText="RICH EDITOR"
                rows={6}
              />
            </div>


            {/* 4.5 PRODUCT CONTENT SECTION */}
            <div className="space-y-4 pt-3 pb-1 border-t border-b border-neutral-200/60 my-2">
              <h3 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">Product Content</h3>

              {/* Name Options (Dynamic List) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold text-neutral-700 uppercase tracking-wider">
                    Name Options (Alternative Customer Names)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddNameOption}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-dark hover:text-black no-underline hover:no-underline transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Add Name Option
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.nameOptions.length === 0 ? (
                    <p className="text-xs text-neutral-400 italic">No name options added.</p>
                  ) : (
                    formData.nameOptions.map((nameOpt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={nameOpt}
                          onChange={(e) => handleNameOptionChange(idx, e.target.value)}
                          placeholder="e.g. Ivory Heart Kurti Dress"
                          className="flex-1 px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-sans text-brand-dark focus:outline-none focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveNameOption(idx)}
                          className="p-2 text-neutral-400 hover:text-rose-600 transition-colors"
                          title="Remove name option"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Product Details (Rich Editor) - hidden on the storefront when left empty */}
              <RichDescriptionEditor
                id="productDetails"
                value={formData.productDetailsText || ''}
                onChange={(val) => setFormData(prev => ({ ...prev, productDetailsText: val }))}
                placeholder="Fabric, fit, lining, closure, care notes... Use headings and bullet lists to structure the details."
                title="PRODUCT DETAILS"
                badgeText="RICH EDITOR"
                rows={5}
              />

              {/* Product Details table (storefront) - shown under the rich details, hidden when empty */}
              <div className="space-y-3 pt-3 border-t border-neutral-200/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
                        Product Details Table
                      </label>
                      <span className="text-[10px] font-semibold px-2 py-0.5 bg-neutral-900 text-white rounded">
                        Shown in Product Details
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Rows shown as a table inside the "PRODUCT DETAILS" section on the product page. Leave empty to hide the table.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={handleLoadAdditionalInfoTemplate}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 hover:text-black bg-neutral-100 hover:bg-neutral-200 px-2.5 py-1 rounded transition-colors cursor-pointer"
                      title="Load standard luxury apparel preset rows (Fabric, Skirt hem, Closure, Lining, Top)"
                    >
                      Load Preset
                    </button>
                    {formData.specifications.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAdditionalInfo}
                        className="text-[11px] font-semibold text-neutral-400 hover:text-rose-600 px-1 py-1 transition-colors cursor-pointer"
                        title="Clear all rows"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleAddSpecification}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-brand-dark hover:bg-neutral-800 px-2.5 py-1 rounded transition-colors cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Add Row
                    </button>
                  </div>
                </div>

                {formData.specifications.length === 0 ? (
                  <div className="p-4 bg-neutral-50 border border-dashed border-neutral-200 rounded-xl text-center">
                    <p className="text-xs text-neutral-500 mb-2">No additional information rows added.</p>
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleLoadAdditionalInfoTemplate}
                        className="text-xs font-bold text-brand-dark hover:underline cursor-pointer"
                      >
                        Load Standard Preset Rows
                      </button>
                      <span className="text-neutral-300">•</span>
                      <button
                        type="button"
                        onClick={handleAddSpecification}
                        className="text-xs font-bold text-brand-dark hover:underline cursor-pointer"
                      >
                        + Add Custom Row
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="hidden sm:grid grid-cols-12 gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      <div className="col-span-4">Attribute / Title</div>
                      <div className="col-span-7">Value / Specification Detail</div>
                      <div className="col-span-1 text-center">Action</div>
                    </div>
                    {formData.specifications.map((spec, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 bg-neutral-50/80 rounded-lg border border-neutral-200/70">
                        <input
                          type="text"
                          value={spec.label}
                          onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                          placeholder="e.g. Fabric, Closure, Lining, Care"
                          className="w-full sm:w-1/3 px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans font-medium text-brand-dark focus:outline-none focus:border-brand-dark"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                          placeholder="e.g. Embroidered fabric with sequin detailing"
                          className="w-full sm:flex-1 px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans text-brand-dark focus:outline-none focus:border-brand-dark"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSpecification(idx)}
                          className="self-end sm:self-center p-2 text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Remove row"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 4.75 Reference Products (Complete the Look - Optional) */}
            <ReferenceProductsPicker
              selectedProducts={referenceProducts}
              onChange={setReferenceProducts}
              disabled={creating}
            />

            {/* 5. Pricing & Stock Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-neutral-50/60 p-4 rounded-xl border border-neutral-200/80">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  Original Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.originalPrice}
                  onChange={handleOriginalPriceChange}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans font-medium text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  Discount %
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discountPercent}
                  onChange={handleDiscountChange}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans font-medium text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  Price (Current ₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handlePriceChange}
                  onBlur={() => handleBlur('price')}
                  placeholder="0.00"
                  className={`w-full px-3 py-2 bg-white border rounded-lg text-xs font-sans font-semibold text-brand-dark focus:outline-none focus:ring-1 ${
                    errors.price ? 'border-rose-400 focus:ring-rose-400 bg-rose-50' : 'border-neutral-200 focus:ring-brand-dark'
                  }`}
                />
                {errors.price && <p className="text-[10px] text-rose-600">{errors.price}</p>}
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stockQuantity === 0 || formData.stockQuantity === '0' || formData.stockQuantity === '' ? '' : formData.stockQuantity}
                  placeholder="0"
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') {
                      setFormData(prev => ({ ...prev, stockQuantity: '' }));
                      return;
                    }
                    const sanitized = raw.replace(/^0+(?=\d)/, '');
                    const parsed = parseInt(sanitized, 10);
                    setFormData(prev => ({ ...prev, stockQuantity: isNaN(parsed) ? '' : parsed }));
                  }}
                  className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans font-medium text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark"
                />
              </div>
            </div>

            {/* 6. Status Checkboxes Row */}
            <div className="flex flex-wrap items-center gap-6 p-4 bg-neutral-50/60 rounded-xl border border-neutral-200/80">
              {/* Active Checkbox */}
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData(prev => ({ ...prev, active: e.target.checked }))}
                  className="w-4 h-4 rounded text-brand-dark focus:ring-brand-dark border-neutral-300"
                />
                <span className="text-xs font-medium text-brand-dark">Active (Visible on storefront)</span>
              </label>

              {/* Read-only Auto In-Stock Checkbox */}
              <label className="inline-flex items-center gap-2 cursor-not-allowed opacity-80" title="Auto-updated based on Stock Quantity">
                <input
                  type="checkbox"
                  checked={Number(formData.stockQuantity) > 0}
                  disabled
                  className="w-4 h-4 rounded text-emerald-600 border-neutral-300 cursor-not-allowed"
                />
                <span className="text-xs font-medium text-neutral-600">
                  In Stock <span className="text-[10px] text-neutral-400 font-normal">(Auto-updated)</span>
                </span>
              </label>

              {/* Promoted Checkbox */}
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.promoted}
                  onChange={(e) => setFormData(prev => ({ ...prev, promoted: e.target.checked }))}
                  className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-neutral-300"
                />
                <span className="text-xs font-medium text-brand-dark">Promoted / Featured</span>
              </label>

              {/* Recommended for You Checkbox */}
              <label className="inline-flex items-center gap-2 cursor-pointer" title="Show this product in the Recommended for You section on the storefront.">
                <input
                  type="checkbox"
                  checked={formData.is_recommended}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_recommended: e.target.checked }))}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-neutral-300"
                />
                <span className="text-xs font-medium text-brand-dark">Recommended for You</span>
              </label>
              {recommendationStatus && (
                    <p className={`text-[11px] mt-1 basis-full leading-snug ${recommendationStatus.missing > 0 ? 'text-amber-700 font-semibold' : 'text-neutral-500'}`}>
                      {recommendationStatus.text}
                    </p>
                  )}
            </div>

            {/* 7. Available Sizes (Tag/Chip Input with Presets & Strict Validation) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                  Sizes Available
                </label>
                <span className="text-[11px] text-neutral-400">
                  Quick-pick presets or enter custom size
                </span>
              </div>

              {/* Quick Add Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
                <span className="text-[10px] uppercase font-semibold text-neutral-400 mr-0.5">Presets:</span>
                {STANDARD_QUICK_SIZES.map((sz) => {
                  const isSelected = formData.sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleTogglePresetSize(sz)}
                      className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all border ${
                        isSelected
                          ? 'bg-brand-dark text-white border-brand-dark shadow-2xs'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-black'
                      }`}
                    >
                      {isSelected ? `✓ ${sz}` : `+ ${sz}`}
                    </button>
                  );
                })}
              </div>

              <div className={`flex flex-wrap items-center gap-2 p-2.5 bg-neutral-50 border rounded-xl min-h-[44px] transition-colors ${
                sizeError ? 'border-rose-400 ring-1 ring-rose-400/20' : 'border-neutral-200 focus-within:border-neutral-400'
              }`}>
                {formData.sizes.map((sz) => (
                  <span
                    key={sz}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-200 text-brand-dark text-xs font-semibold rounded-md shadow-2xs"
                  >
                    {sz}
                    <button
                      type="button"
                      onClick={() => handleRemoveSize(sz)}
                      className="text-neutral-400 hover:text-rose-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <div className="flex-1 flex items-center min-w-[170px] gap-1.5">
                  <input
                    type="text"
                    value={sizeInput}
                    onChange={(e) => {
                      setSizeInput(e.target.value);
                      if (sizeError) setSizeError(null);
                    }}
                    onKeyDown={handleAddSize}
                    placeholder="Type size (e.g. XL or 28) & press Enter..."
                    className="flex-1 bg-transparent text-xs text-brand-dark focus:outline-none placeholder-neutral-400"
                  />
                  {sizeInput.trim() && (
                    <button
                      type="button"
                      onClick={handleAddSize}
                      className="shrink-0 px-2.5 py-1 text-xs font-semibold bg-brand-dark text-white rounded-md hover:bg-black transition-colors"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>

              {sizeError && (
                <div className="flex items-center gap-1.5 text-xs text-rose-600 font-medium pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{sizeError}</span>
                </div>
              )}

              {/* 7b. Size-Wise Inventory & Stock Management */}
              {formData.sizes.length > 0 && (
                <div className="mt-3 p-4 bg-white rounded-xl border border-neutral-200 shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-2.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-neutral-700" />
                        <h5 className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-admin">
                          Size-Wise Inventory & Stock
                        </h5>
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        Set available stock per size. Sizes with 0 units will automatically show as <span className="font-semibold text-rose-600">Out of Stock</span> on the storefront.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 rounded-lg text-xs font-bold text-neutral-800 self-start sm:self-auto">
                      <span className="text-[10px] text-neutral-500 uppercase font-semibold">Total:</span>
                      <span>{formData.stockQuantity || 0} units</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {formData.sizes.map((sz) => {
                      const qty = formData.sizeStock?.[sz] !== undefined ? formData.sizeStock[sz] : 0;
                      const isOutOfStock = qty <= 0;

                      return (
                        <div
                          key={sz}
                          className={`p-2.5 rounded-lg border transition-all ${
                            isOutOfStock
                              ? 'bg-rose-50/50 border-rose-200'
                              : 'bg-neutral-50/70 border-neutral-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-neutral-900">Size {sz}</span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                isOutOfStock
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {isOutOfStock ? '0 (Out)' : `${qty} in stock`}
                            </span>
                          </div>
                          <input
                            type="number"
                            min="0"
                            value={qty === 0 || qty === '0' || qty === '' ? '' : qty}
                            placeholder="0"
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => {
                              const rawVal = e.target.value;
                              if (rawVal === '') {
                                const nextSizeStock = { ...(formData.sizeStock || {}), [sz]: '' };
                                const newTotal = Object.values(nextSizeStock).reduce(
                                  (acc, v) => acc + (Math.max(0, parseInt(v, 10)) || 0),
                                  0
                                );
                                setFormData((prev) => ({
                                  ...prev,
                                  sizeStock: nextSizeStock,
                                  stockQuantity: newTotal === 0 ? '' : newTotal
                                }));
                                return;
                              }
                              const sanitized = rawVal.replace(/^0+(?=\d)/, '');
                              const val = Math.max(0, parseInt(sanitized, 10) || 0);
                              const nextSizeStock = { ...(formData.sizeStock || {}), [sz]: val };
                              const newTotal = Object.values(nextSizeStock).reduce(
                                (acc, v) => acc + (Math.max(0, parseInt(v, 10)) || 0),
                                0
                              );
                              setFormData((prev) => ({
                                ...prev,
                                sizeStock: nextSizeStock,
                                stockQuantity: newTotal === 0 ? '' : newTotal
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 bg-white border border-neutral-300 rounded text-xs font-bold text-neutral-900 focus:outline-none focus:ring-1 focus:ring-black"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 8. Available Colors (Tag/Chip Input) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                  Colors Available
                </label>
                <span className="text-[11px] text-neutral-400">
                  HEX (e.g. #8B0000) or apparel color name
                </span>
              </div>

              {/* Quick Add Color Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
                <span className="text-[10px] uppercase font-semibold text-neutral-400 mr-0.5">Presets:</span>
                {POPULAR_FASHION_COLORS.map(({ name, hex }) => {
                  const isSelected = formData.colors.some(
                    c => c.toLowerCase() === name.toLowerCase() || c.toLowerCase() === hex.toLowerCase()
                  );
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleTogglePresetColor(name)}
                      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md font-semibold transition-all border ${
                        isSelected
                          ? 'bg-brand-dark text-white border-brand-dark shadow-2xs'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-black'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full border shrink-0 ${isSelected ? 'border-white/80' : 'border-black/20'}`}
                        style={{ background: hex }}
                      />
                      <span>{isSelected ? `✓ ${name}` : `+ ${name}`}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className={`flex flex-wrap items-center gap-2 p-2.5 bg-neutral-50 border rounded-xl min-h-[44px] transition-colors ${
                  colorError
                    ? 'border-rose-400 ring-1 ring-rose-400/20'
                    : 'border-neutral-200 focus-within:border-neutral-400'
                }`}
              >
                {/* Presets are toggled above; only custom colors are listed here */}
                  {formData.colors.filter((col) => !POPULAR_FASHION_COLORS.some(({ name, hex }) => col.toLowerCase() === name.toLowerCase() || col.toLowerCase() === hex.toLowerCase())).map((col) => (
                  <span
                    key={col}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-200 text-brand-dark text-xs font-semibold rounded-md shadow-2xs"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 shrink-0 shadow-2xs"
                      style={{ background: getSwatchCss(col) }}
                      aria-hidden="true"
                    />
                    <span>{col}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveColor(col)}
                      className="text-neutral-400 hover:text-rose-600 transition-colors ml-0.5"
                      title={`Remove ${col}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <div className="flex-1 flex items-center min-w-[200px] gap-1.5">
                  <input
                    type="text"
                    value={colorInput}
                    onChange={(e) => {
                      setColorInput(e.target.value);
                      if (colorError) setColorError(null);
                    }}
                    onKeyDown={handleAddColor}
                    placeholder="Type color (e.g. Emerald Green) & press Enter..."
                    className="flex-1 bg-transparent text-xs text-brand-dark focus:outline-none placeholder-neutral-400"
                  />
                  {colorInput.trim() && (
                    <button
                      type="button"
                      onClick={handleAddColor}
                      className="shrink-0 px-2.5 py-1 text-xs font-semibold bg-brand-dark text-white rounded-md hover:bg-black transition-colors"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>

              {colorError && (
                <div className="flex items-center gap-1.5 text-xs text-rose-600 font-medium pt-0.5 animate-in fade-in">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{colorError}</span>
                </div>
              )}
            </div>

            {/* 10. Care Instructions */}
            <div className="space-y-1.5">
              <RichDescriptionEditor
                id="careInstructions"
                value={formData.careInstructions || ''}
                onChange={(val) => setFormData(prev => ({ ...prev, careInstructions: val }))}
                placeholder="e.g. Dry clean only. Steam press on reverse side. Store in a breathable muslin bag."
                title="CARE INSTRUCTIONS (OPTIONAL)"
                badgeText="RICH EDITOR"
                rows={4}
              />
            </div>

            {/* 11. Product Images */}
            <div ref={imagesRef} className="space-y-3 scroll-mt-6">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                    Product Images <span className="text-rose-600 font-bold">*</span>
                  </label>
                  <p className="text-[11px] text-neutral-400">
                    At least 1 product image is required. Upload up to 5 images. The first image will be the main cover photo.
                  </p>
                </div>
                <span className={`text-xs font-mono font-medium ${formData.images.length === 0 ? 'text-rose-600 font-semibold' : 'text-neutral-500'}`}>
                  {formData.images.length} / 5 selected
                </span>
              </div>

              {errors.images && (
                <div className="flex items-center gap-1.5 text-xs text-rose-600 font-medium p-2.5 bg-rose-50 border border-rose-200 rounded-xl">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.images}</span>
                </div>
              )}

              {/* Images Thumbnail Grid */}
              <div className={`grid grid-cols-3 sm:grid-cols-5 gap-3 p-1 rounded-xl transition-colors ${
                errors.images ? 'border border-dashed border-rose-400 bg-rose-50/10' : ''
              }`}>
                {formData.images.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative group aspect-3/4 bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200 shadow-2xs"
                  >
                    <img
                      src={imgUrl}
                      alt={`Product preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 bg-brand-dark/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider uppercase">
                        Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      title="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {/* Add Image Tile */}
                {formData.images.length < 5 && (
                  <label className="aspect-3/4 border-2 border-dashed border-neutral-300 hover:border-brand-dark rounded-xl flex flex-col items-center justify-center cursor-pointer bg-neutral-50 hover:bg-neutral-100/60 transition-all p-2 text-center">
                    {uploadingImage ? (
                      <Loader2 className="w-5 h-5 animate-spin text-brand-dark" />
                    ) : (
                      <>
                        <Upload className="w-5 h-5 text-neutral-400 mb-1" />
                        <span className="text-[10px] font-semibold text-neutral-600 uppercase tracking-wide">
                          + Add Image
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Option to paste Image URL directly */}
              <div className="pt-1">
                {!showUrlInput ? (
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(true)}
                    className="text-[11px] font-semibold text-neutral-500 hover:text-brand-dark no-underline hover:no-underline transition-colors cursor-pointer"
                    style={{ textDecoration: 'none' }}
                  >
                    + Or add image via direct URL
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://example.com/product-image.jpg"
                      className="flex-1 px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-1.5 bg-brand-dark text-white text-xs font-semibold rounded-lg"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUrlInput(false)}
                      className="text-xs text-neutral-400 hover:text-neutral-600"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 11b. Colour-Wise Images (Optional) */}
            <ColorWiseImages
              colors={formData.colors}
              sizes={formData.sizes}
              colorImages={colorImages}
              onChange={setColorImages}
            />

            {/* 12. Product Video (Single Video) */}
            <div className="space-y-3 pt-3 border-t border-neutral-100">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                    Product Video (Optional)
                  </label>
                  <p className="text-[11px] text-neutral-400">
                    Upload 1 product showcase video. It will appear at the end of the image gallery.
                  </p>
                </div>
                <span className={`text-xs font-mono font-medium ${formData.video_url ? 'text-emerald-600 font-semibold' : 'text-neutral-500'}`}>
                  {formData.video_url ? '1 / 1 uploaded' : '0 / 1 selected'}
                </span>
              </div>

              {formData.video_url ? (
                <div className="relative w-full max-w-sm rounded-xl overflow-hidden border border-neutral-300 bg-black shadow-xs group">
                  <video
                    src={formData.video_url}
                    controls
                    muted
                    playsInline
                    className="w-full max-h-56 object-contain bg-black"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    className="absolute top-2 right-2 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md transition-all cursor-pointer"
                    title="Remove video"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="w-full max-w-sm">
                  <label className="h-28 border-2 border-dashed border-neutral-300 hover:border-brand-dark rounded-xl flex flex-col items-center justify-center cursor-pointer bg-neutral-50 hover:bg-neutral-100/60 transition-all p-3 text-center">
                    {uploadingVideo ? (
                      <Loader2 className="w-6 h-6 animate-spin text-brand-dark" />
                    ) : (
                      <>
                        <Film className="w-6 h-6 text-neutral-400 mb-1.5" />
                        <span className="text-[11px] font-semibold text-neutral-700 uppercase tracking-wide">
                          + Upload Product Video
                        </span>
                        <span className="text-[10px] text-neutral-400 mt-0.5">
                          MP4, WebM or MOV (Max 1 video)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      disabled={uploadingVideo}
                      className="hidden"
                    />
                  </label>

                  <div className="pt-2">
                    {!showVideoUrlInput ? (
                      <button
                        type="button"
                        onClick={() => setShowVideoUrlInput(true)}
                        className="text-[11px] font-semibold text-neutral-500 hover:text-brand-dark no-underline hover:no-underline transition-colors cursor-pointer"
                        style={{ textDecoration: 'none' }}
                      >
                        + Or add video via direct URL
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="url"
                          value={videoUrlInput}
                          onChange={(e) => setVideoUrlInput(e.target.value)}
                          placeholder="https://example.com/product-video.mp4"
                          className="flex-1 px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleAddVideoUrl}
                          className="px-3 py-1.5 bg-brand-dark text-white text-xs font-semibold rounded-lg"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowVideoUrlInput(false)}
                          className="text-xs text-neutral-400 hover:text-neutral-600"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Modal Sticky Footer */}
        <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50/90 shrink-0 flex items-center justify-end gap-3 font-admin">
          <button
            type="button"
            onClick={onClose}
            disabled={creating}
            className="px-5 py-2.5 h-10 border border-neutral-300 text-neutral-700 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-neutral-100 hover:text-neutral-950 transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-product-form"
            disabled={creating}
            className="px-6 py-2.5 h-10 bg-neutral-950 text-white hover:bg-black rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Create Product</span>
          </button>
        </div>


      </div>
    </div>
  );
};

export default AddProductModal;

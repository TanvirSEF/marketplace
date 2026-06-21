<?php

namespace App\Modules\Api\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Api\Contracts\PurchaseVerificationServiceInterface;
use App\Modules\Api\Http\Requests\VerifyPurchaseRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PurchaseVerificationController extends Controller
{
    public function __construct(
        protected PurchaseVerificationServiceInterface $verificationService
    ) {}

    /**
     * Verify a purchase code.
     *
     * @param VerifyPurchaseRequest $request
     * @return JsonResponse
     */
    public function verify(VerifyPurchaseRequest $request): JsonResponse
    {
        $result = $this->verificationService->verifyPurchaseCode(
            $request->getPurchaseCode(),
            $request->user()
        );

        if (!$result['success']) {
            return response()->json([
                'success' => false,
                'error' => $result['error'],
                'code' => $result['code'],
            ], $result['code']);
        }

        return response()->json([
            'success' => true,
            'data' => $result['data'],
        ]);
    }

    /**
     * Get purchase codes for the authenticated buyer.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function buyerCodes(Request $request): JsonResponse
    {
        $codes = $this->verificationService->getBuyerPurchaseCodes($request->user());

        return response()->json([
            'success' => true,
            'data' => $codes,
        ]);
    }

    /**
     * Get sales data for the authenticated seller.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function sellerSales(Request $request): JsonResponse
    {
        $perPage = (int) $request->input('per_page', 15);
        $sales = $this->verificationService->getSellerSales($request->user(), $perPage);

        return response()->json($sales);
    }
}

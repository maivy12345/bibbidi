<?php

namespace Database\Seeders;

use App\Models\StoreData;
use App\Models\User;
use Illuminate\Database\Seeder;

class StoreDataSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@bibbidi.com')->first();

        if (!$admin) {
            $this->command->error('Admin user not found. Run UserSeeder first.');
            return;
        }

        // ─── 40 sản phẩm ──────────────────────────────────────────────────────
        $products = [
            ["id"=>"yfakqgpf","code"=>"SP-00000001","name"=>"gau co tai1","category"=>"khác","unit"=>"cái","price"=>60000,"openingStock"=>5,"image"=>""],
            ["id"=>"k8qfskgv","code"=>"SP-00000002","name"=>"gau co tai2","category"=>"khác","unit"=>"cái","price"=>60000,"openingStock"=>5,"image"=>""],
            ["id"=>"mnrgt82x","code"=>"SP-00000003","name"=>"gau co tai3","category"=>"khác","unit"=>"cái","price"=>60000,"openingStock"=>5,"image"=>""],
            ["id"=>"ai2egmoe","code"=>"SP-00000004","name"=>"gau no1","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"ptb1vu71","code"=>"SP-00000005","name"=>"gau yem1","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"2cdr7r9n","code"=>"SP-00000006","name"=>"gau yem2","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"xoyqyvxc","code"=>"SP-00000007","name"=>"gau yem3","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"oc80iz9r","code"=>"SP-00000008","name"=>"gau yem4","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"m3brrhaw","code"=>"SP-00000009","name"=>"gau yem5","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"knrm3m0n","code"=>"SP-00000010","name"=>"gau yem6","category"=>"khác","unit"=>"cái","price"=>50000,"openingStock"=>5,"image"=>""],
            ["id"=>"3juswex1","code"=>"SP-00000011","name"=>"gau1","category"=>"khác","unit"=>"cái","price"=>90000,"openingStock"=>3,"image"=>""],
            ["id"=>"y9ohrs3f","code"=>"SP-00000012","name"=>"gau2","category"=>"khác","unit"=>"cái","price"=>90000,"openingStock"=>5,"image"=>""],
            ["id"=>"fvn3ax3a","code"=>"SP-00000013","name"=>"gau3","category"=>"khác","unit"=>"cái","price"=>90000,"openingStock"=>5,"image"=>""],
            ["id"=>"2qahr6oa","code"=>"SP-00000014","name"=>"gau4","category"=>"khác","unit"=>"cái","price"=>90000,"openingStock"=>5,"image"=>""],
            ["id"=>"o5ud6fw5","code"=>"SP-00000015","name"=>"gau5","category"=>"khác","unit"=>"cái","price"=>90000,"openingStock"=>3,"image"=>""],
            ["id"=>"skgu0e7z","code"=>"SP-00000016","name"=>"sao1","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"hvyq9zcj","code"=>"SP-00000017","name"=>"sao2","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"fjxz4v0i","code"=>"SP-00000018","name"=>"sao3","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"sqkj0olc","code"=>"SP-00000019","name"=>"sao4","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"bz0uz90b","code"=>"SP-00000020","name"=>"sao5","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"xlkuqjp8","code"=>"SP-00000021","name"=>"sao6","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"vw8l8dop","code"=>"SP-00000022","name"=>"sao7","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"ztz9uukz","code"=>"SP-00000023","name"=>"sao8","category"=>"khác","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"bvfvwb9o","code"=>"SP-00000024","name"=>"scrun1","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"goj0gaq5","code"=>"SP-00000025","name"=>"scrun10","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"tbdxr2bw","code"=>"SP-00000026","name"=>"scrun11","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>10,"image"=>""],
            ["id"=>"40hwpq2f","code"=>"SP-00000027","name"=>"scrun12","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"6sqaf5bo","code"=>"SP-00000028","name"=>"scrun13","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"qs6wx4hx","code"=>"SP-00000029","name"=>"scrun14","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>10,"image"=>""],
            ["id"=>"ws3dup6x","code"=>"SP-00000030","name"=>"scrun15","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"c6u6zfao","code"=>"SP-00000031","name"=>"scrun16","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>5,"image"=>""],
            ["id"=>"4fmnkx35","code"=>"SP-00000032","name"=>"scrun17","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>5,"image"=>""],
            ["id"=>"owslhvmm","code"=>"SP-00000033","name"=>"scrun2","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>10,"image"=>""],
            ["id"=>"g09ksq4g","code"=>"SP-00000034","name"=>"scrun3","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"5ilirxhq","code"=>"SP-00000035","name"=>"scrun4","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>10,"image"=>""],
            ["id"=>"syvt0ngh","code"=>"SP-00000036","name"=>"scrun5","category"=>"scrunchie","unit"=>"cái","price"=>15000,"openingStock"=>5,"image"=>""],
            ["id"=>"7r8jju3z","code"=>"SP-00000037","name"=>"scrun6","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>5,"image"=>""],
            ["id"=>"y2ivnrsu","code"=>"SP-00000038","name"=>"scrun7","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>5,"image"=>""],
            ["id"=>"j1v1j3pp","code"=>"SP-00000039","name"=>"scrun8","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>10,"image"=>""],
            ["id"=>"7m881b0k","code"=>"SP-00000040","name"=>"scrun9","category"=>"scrunchie","unit"=>"cái","price"=>10000,"openingStock"=>10,"image"=>""],
        ];

        // ─── 40 lô hàng (tồn đầu kỳ) ─────────────────────────────────────────
        $batches = [
            ["id"=>"kqz3nwq9","productId"=>"yfakqgpf","lotCode"=>"LO-OPEN-SP-00000001","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>27462,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"v9hvbkz3","productId"=>"k8qfskgv","lotCode"=>"LO-OPEN-SP-00000002","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>27462,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"sq56z7jz","productId"=>"mnrgt82x","lotCode"=>"LO-OPEN-SP-00000003","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>27462,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"jzbz2qfe","productId"=>"ai2egmoe","lotCode"=>"LO-OPEN-SP-00000004","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"zk94qjl7","productId"=>"ptb1vu71","lotCode"=>"LO-OPEN-SP-00000005","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"a5wi6fsf","productId"=>"2cdr7r9n","lotCode"=>"LO-OPEN-SP-00000006","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"vry5zwyh","productId"=>"xoyqyvxc","lotCode"=>"LO-OPEN-SP-00000007","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"8s3j5093","productId"=>"oc80iz9r","lotCode"=>"LO-OPEN-SP-00000008","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"m290mm1s","productId"=>"m3brrhaw","lotCode"=>"LO-OPEN-SP-00000009","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"ixk15npg","productId"=>"knrm3m0n","lotCode"=>"LO-OPEN-SP-00000010","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>23482,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"qs7ynlto","productId"=>"3juswex1","lotCode"=>"LO-OPEN-SP-00000011","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>43382,"qtyInitial"=>3,"qtyRemaining"=>3,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"3ueyzsb8","productId"=>"y9ohrs3f","lotCode"=>"LO-OPEN-SP-00000012","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>39402,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"0rza6o9v","productId"=>"fvn3ax3a","lotCode"=>"LO-OPEN-SP-00000013","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>39402,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"8nzx38e2","productId"=>"2qahr6oa","lotCode"=>"LO-OPEN-SP-00000014","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>43382,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"887k439g","productId"=>"o5ud6fw5","lotCode"=>"LO-OPEN-SP-00000015","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>43382,"qtyInitial"=>3,"qtyRemaining"=>3,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"bxxidd4z","productId"=>"skgu0e7z","lotCode"=>"LO-OPEN-SP-00000016","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4776,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"6jmam5t1","productId"=>"hvyq9zcj","lotCode"=>"LO-OPEN-SP-00000017","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5174,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"eoab1j5u","productId"=>"fjxz4v0i","lotCode"=>"LO-OPEN-SP-00000018","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4776,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"62pi059s","productId"=>"sqkj0olc","lotCode"=>"LO-OPEN-SP-00000019","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4378,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"ykwk0rp3","productId"=>"bz0uz90b","lotCode"=>"LO-OPEN-SP-00000020","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4776,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"30cxei22","productId"=>"xlkuqjp8","lotCode"=>"LO-OPEN-SP-00000021","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4378,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"bwq9m3d7","productId"=>"vw8l8dop","lotCode"=>"LO-OPEN-SP-00000022","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4378,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"tkzl0n1m","productId"=>"ztz9uukz","lotCode"=>"LO-OPEN-SP-00000023","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5572,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"2ybb484h","productId"=>"bvfvwb9o","lotCode"=>"LO-OPEN-SP-00000024","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5771,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"wrvfk8qg","productId"=>"goj0gaq5","lotCode"=>"LO-OPEN-SP-00000025","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5970,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"p5nxy18w","productId"=>"tbdxr2bw","lotCode"=>"LO-OPEN-SP-00000026","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>3781,"qtyInitial"=>10,"qtyRemaining"=>10,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"cn1gjen7","productId"=>"40hwpq2f","lotCode"=>"LO-OPEN-SP-00000027","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>6368,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"55fsirgq","productId"=>"6sqaf5bo","lotCode"=>"LO-OPEN-SP-00000028","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5771,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"7nwfmks7","productId"=>"qs6wx4hx","lotCode"=>"LO-OPEN-SP-00000029","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>2825,"qtyInitial"=>10,"qtyRemaining"=>10,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"591cptc1","productId"=>"ws3dup6x","lotCode"=>"LO-OPEN-SP-00000030","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>6805,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"g2gzrqed","productId"=>"c6u6zfao","lotCode"=>"LO-OPEN-SP-00000031","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4577,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"abky6hxh","productId"=>"4fmnkx35","lotCode"=>"LO-OPEN-SP-00000032","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>3781,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"imweau13","productId"=>"owslhvmm","lotCode"=>"LO-OPEN-SP-00000033","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>4577,"qtyInitial"=>10,"qtyRemaining"=>10,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"6vu9mov2","productId"=>"g09ksq4g","lotCode"=>"LO-OPEN-SP-00000034","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5572,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"xja3wtku","productId"=>"5ilirxhq","lotCode"=>"LO-OPEN-SP-00000035","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>2388,"qtyInitial"=>10,"qtyRemaining"=>10,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"2itdl4v1","productId"=>"syvt0ngh","lotCode"=>"LO-OPEN-SP-00000036","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>5771,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"ub7gu5b8","productId"=>"7r8jju3z","lotCode"=>"LO-OPEN-SP-00000037","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>3781,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"lucmzav0","productId"=>"y2ivnrsu","lotCode"=>"LO-OPEN-SP-00000038","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>2587,"qtyInitial"=>5,"qtyRemaining"=>5,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"94y7b3fh","productId"=>"j1v1j3pp","lotCode"=>"LO-OPEN-SP-00000039","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>3064,"qtyInitial"=>10,"qtyRemaining"=>10,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
            ["id"=>"bed8vlfj","productId"=>"7m881b0k","lotCode"=>"LO-OPEN-SP-00000040","receivedAt"=>"2026-06-03T00:00:00.000Z","expiryDate"=>"","unitCost"=>2587,"qtyInitial"=>10,"qtyRemaining"=>10,"warehouse"=>"main","sourceOrderCode"=>"","note"=>""],
        ];

        // ─── 4 chương trình khuyến mãi ────────────────────────────────────────
        $promotions = [
            [
                "id"             => "promo-fp-scrunchie",
                "name"           => "Đồng giá 12k/15k cho scrunchie",
                "type"           => "flat_price",
                "value"          => 0,
                "buyQty"         => 0,
                "getQty"         => 0,
                "minOrderAmount" => 0,
                "startDate"      => "",
                "endDate"        => "",
                "active"         => true,
                "note"           => "Scrunchie nhỏ 12.000đ — Scrunchie lớn 15.000đ",
            ],
            [
                "id"             => "promo-freeship-150k",
                "name"           => "Freeship cho đơn hàng trên 150k",
                "type"           => "freeship",
                "value"          => 0,
                "buyQty"         => 0,
                "getQty"         => 0,
                "minOrderAmount" => 150000,
                "startDate"      => "",
                "endDate"        => "",
                "active"         => true,
                "note"           => "Miễn phí vận chuyển cho đơn từ 150.000đ trở lên",
            ],
            [
                "id"             => "promo-buybear-scrunchie",
                "name"           => "Mua gấu tặng 1 scrunchie bất kỳ",
                "type"           => "buy_x_get_y",
                "value"          => 0,
                "buyQty"         => 1,
                "getQty"         => 1,
                "minOrderAmount" => 0,
                "startDate"      => "",
                "endDate"        => "",
                "active"         => true,
                "note"           => "Mua bất kỳ sản phẩm gấu, tặng kèm 1 scrunchie tuỳ chọn",
            ],
            [
                "id"             => "promo-gift-sticker",
                "name"           => "Tặng sticker ngẫu nhiên cho khách có đơn hàng",
                "type"           => "gift",
                "value"          => 0,
                "buyQty"         => 0,
                "getQty"         => 0,
                "minOrderAmount" => 0,
                "startDate"      => "",
                "endDate"        => "",
                "active"         => true,
                "note"           => "Mỗi đơn hàng được tặng kèm 1 sticker ngẫu nhiên",
            ],
        ];

        // ─── Ghi vào store_data của admin ─────────────────────────────────────
        $storeData = [
            'products'   => $products,
            'customers'  => [],
            'orders'     => [],
            'batches'    => $batches,
            'promotions' => $promotions,
        ];

        StoreData::updateOrCreate(
            ['user_id' => $admin->id],
            ['data'    => json_encode($storeData, JSON_UNESCAPED_UNICODE)]
        );

        $this->command->info('✓ Đã import dữ liệu mẫu cho ' . $admin->email . ':');
        $this->command->info('  • ' . count($products)   . ' sản phẩm (SP-00000001 → SP-00000040)');
        $this->command->info('  • ' . count($batches)    . ' lô hàng tồn đầu kỳ');
        $this->command->info('  • ' . count($promotions) . ' chương trình khuyến mãi');
        $this->command->info('  • 0 khách hàng (chưa có dữ liệu)');
        $this->command->info('  • 0 đơn hàng  (chưa có dữ liệu)');
    }
}

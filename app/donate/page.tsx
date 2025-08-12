import Image from "next/image"

export default function DonatePage() {
  return (
    <div className="flex flex-col gap-10">
      <p>Nếu thấy website để lại cho bạn thông tin hữu ích và một ly coffee mà không làm bạn nghèo đi thì hãy donate để duy trì và phát triển website. Cảm ơn bạn đã đồng hành cùng tftguide.org! </p>
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="flex justify-center w-full py-8 relative border-2 border-pink-900 rounded-xl font-semibold">
        <div className="absolute text-black bg-gradient-to-r from-pink-500 to-pink-800 rounded-2xl w-20 h-7 flex justify-center items-center left-1/2 -top-4 -translate-x-1/2 ">MOMO</div>
        <Image priority src="/assets/images/general/momo-qr.jpg" alt="momo qr icon" width={459} height={459} className="w-70 h-70 rounded-xl" />
      </div>
      <div className="flex justify-center w-full py-8 relative border-2 border-blue-900 rounded-xl font-semibold">
        <div className="absolute text-black bg-gradient-to-r from-blue-500 to-blue-800 rounded-2xl w-20 h-7 flex justify-center items-center left-1/2 -top-4 -translate-x-1/2 ">ZALO</div>
        <Image src="/assets/images/general/zalo-pay-qr.jpg" alt="zalo pay qr icon" width={459} height={459} className="w-70 h-70 rounded-xl" />
      </div>
      </div>
    </div>
  )
}

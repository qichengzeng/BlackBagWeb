<template>
	<div class='projectIndex'>
		<!-- <el-card style="margin-bottom: 10px;">
			<h2 style="margin-top: 0px;">项目基本信息</h2>
			<div class='data base_info'>
				<el-descriptions :column="3" border >
					 <el-descriptions-item min-width="200px" label="项目名称" label-align='center'>{{ projectDetail.name }}</el-descriptions-item>
					 <el-descriptions-item min-width="200px" label="项目描述" label-align='center'>{{ projectDetail.desc }}</el-descriptions-item>
					 <el-descriptions-item min-width="200px" label="消息推送地址" label-align='center'>{{ projectDetail.url }}</el-descriptions-item>
					 <el-descriptions-item min-width="200px" label="创建人" label-align='center'>{{ projectDetail.create_by_name }}</el-descriptions-item>
					 <el-descriptions-item min-width="200px" label="项目创建时间" label-align='center'>{{ projectDetail.create_time }}</el-descriptions-item>
					 <el-descriptions-item min-width="200px" label="项目更新时间" label-align='center'>{{ projectDetail.update_time }}</el-descriptions-item>
					 <el-descriptions-item min-width="200px" label="项目成员" label-align='center'>
						<el-tag v-for="item in projectDetail.user_names"  effect="dark" round style="margin-right: 5px;">{{ item.username }}</el-tag>
					 </el-descriptions-item>
				</el-descriptions>
			</div>
		</el-card> -->
		<div class="project-info-container">
		    <!-- 基本信息卡片 -->
		    <el-card shadow="never" class="info-card">
		      <div class="card-header">
		        <h2>项目基本信息</h2>
		      </div>
		      <div class="info-grid">
		        <div class="info-item">
		          <span class="info-label">项目名称</span>
		          <div class="info-content">{{ projectDetail.name }}</div>
		        </div>
		        <div class="info-item">
		          <span class="info-label">创建人</span>
		          <div class="info-content">{{ projectDetail.create_by_name }}</div>
		        </div>
				<div class="info-item">
				  <span class="info-label">更新人</span>
				  <div class="info-content">{{ projectDetail.update_by_name }}</div>
				</div>
				<div class="info-item">
				  <span class="info-label">创建时间</span>
				  <div class="info-content">{{ projectDetail.create_time }}</div>
				</div>
				<div class="info-item">
				  <span class="info-label">更新时间</span>
				  <div class="info-content">{{ projectDetail.update_time }}</div>
				</div>
				<div class="info-item">
				  <span class="info-label">消息类型</span>
				  <div class="info-content">{{ projectDetail.msg_push_type_name }}</div>
				</div>
				<div class="info-item full-width">
				  <span class="info-label">项目描述</span>
				  <div class="info-content url-content">{{ projectDetail.desc }}</div>
				</div>
		        <div class="info-item full-width">
		          <span class="info-label">消息推送地址</span>
		          <div class="info-content url-content">{{ projectDetail.url }}</div>
		        </div>
		      </div>
		    </el-card>
		    <!-- 项目成员卡片 -->
		    <el-card shadow="never" class="info-card">
		      <div class="card-header">
		        <h2>项目成员</h2>
		        <span class="member-count">{{ projectDetail.user_names?.length || 0 }}人</span>
		      </div>
		      <div class="member-list">
		        <div v-for="item in projectDetail.user_names" :key="item.id" class="member-item">
		          <el-avatar :size="36" :src="item.avatar" class="member-avatar">
		            {{ item.username?.charAt(0) }}
		          </el-avatar>
		          <div class="member-info">
		            <span class="member-name">{{ item.username }}</span>
		            <span v-if="item.role" class="member-role">{{ item.role }}</span>
		          </div>
		        </div>
		      </div>
		    </el-card>
		  </div>
		<el-card style="margin-bottom: 10px; margin-top: 10px;">
			<div class="card-header">
			  <h2>数据看板</h2>
			</div>
			<el-row style='margin: 15px;'>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.env_number" :value-style="{ color: '#61a0a8',  paddingLeft: '17px'}"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #61a0a8" @click='()=>{this.$router.push({name: "env"})}'>环境个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.service_number" :value-style="{ color: '#409eff', paddingLeft: '11px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #409eff" @click='()=>{this.$router.push({name: "service"})}'>服务个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.plant_number" :value-style="{ color: '#6e7079', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #6e7079" @click='()=>{this.$router.push({name: "plant"})}'>产品个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.module_number" :value-style="{ color: '#ea7ccc', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #ea7ccc" @click='()=>{this.$router.push({name: "module"})}'>模块个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.page_number" :value-style="{ color: '#9a60b4', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #9a60b4" @click='()=>{this.$router.push({name: "page"})}'>页面个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.element_number" :value-style="{ color: '#fc8452', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #fc8452" @click='()=>{this.$router.push({name: "element"})}'>元素个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.step_number" :value-style="{ color: '#3ba272', paddingLeft: '10px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #3ba272" @click='()=>{this.$router.push({name: "step"})}'>步骤个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.tag_number" :value-style="{ color: '#73c0de', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #73c0de" @click='()=>{this.$router.push({name: "tag"})}'>标签个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.suite_number" :value-style="{ color: '#ee6666', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #ee6666" @click='()=>{this.$router.push({name: "suite"})}'>套件个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.script_number" :value-style="{ color: '#fac858', paddingLeft: '17px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #fac858" @click='()=>{this.$router.push({name: "step"})}'>函数个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.report_number" :value-style="{ color: '#91cc75', paddingLeft: '25px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #91cc75" @click='()=>{this.$router.push({name: "report"})}'>功能报告个数</h5>
				</el-col>
				<el-col :span='2'>
					<el-statistic :value="projectDetail.p_report_number" :value-style="{ color: '#5470c6', paddingLeft: '25px' }"></el-statistic>
					<h5 style="display: inline-flex; align-items: center; color: #5470c6" @click='()=>{this.$router.push({name: "reportlocust"})}'>性能报告个数</h5>
				</el-col>
			</el-row>
		</el-card>
		<div class='data caes_info' style="margin-bottom: 10px;">
			<el-card>
				<v-chart :option="suiteResultOption" autoresize  style="height: 300px; "/>
			</el-card>
		</div>
		<div class='data interface_info' >
			<el-row :gutter="10">
				<el-col :span="16">
					<el-card style="margin-bottom: 10px;">
						<v-chart  :option="serverOption" autoresize  style="height: 300px"/>
					</el-card>
				</el-col>
				<el-col :span="8">
					<el-card style="margin-bottom: 10px;">
						<v-chart  :option="apiOption" autoresize  style="height: 300px"/>
					</el-card>
				</el-col>
			</el-row>
			<el-row :gutter="10">
				<el-col :span="8">
					<el-card style="margin-bottom: 10px;">
						<v-chart :option="testResultOption" autoresize  style="height: 300px; "/>
					</el-card>
				</el-col>
				<el-col :span="8">
					<el-card style="margin-bottom: 10px;">
						<v-chart  :option="testOption" autoresize  style="height: 300px"/>
					</el-card>
				</el-col>
				<el-col :span="8">
					<el-card style="margin-bottom: 10px;">
						<v-chart  :option="testTypeOption" autoresize  style="height: 300px"/>
					</el-card>
				</el-col>
			</el-row>
			<el-row :gutter="10">
				<el-col :span="12">
					<el-card style="margin-bottom: 10px;">
						<v-chart :option="testCountOption" autoresize  style="height: 300px; "/>
					</el-card>
				</el-col>
				<el-col :span="12">
					<el-card style="margin-bottom: 10px;">
						<v-chart :option="caseTagOption" autoresize  style="height: 300px; "/>
					</el-card>
				</el-col>
			</el-row>
		</div>
	</div>
</template>

<script>
import {mapState} from 'vuex'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, LineChart, BarChart } from 'echarts/charts' // 例如引入折线图
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
use([
  CanvasRenderer,
  PieChart, // 注册折线图
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])
export default {
	data() {
		return {
			projectDetail: {
				case_info: {},
			},
			suiteResultOption: {
				color: ['#52c41a', '#f5222d', '#a8071a'],
				title: {
				  text: '测试报告历史趋势图'
				},
				tooltip: {
				  trigger: 'axis'
				},
				xAxis: {
				  type: 'category',
				  boundaryGap : false,
				  data: ['1', '2', '3']
				},
				yAxis: {
				  type: 'value',
				   name: '百分比(%)'
				},
				legend: {
				    show: true, 
				    data: ['成功率', '失败率', '错误率']
				},
				series: [
				  {
					name: '成功率',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true,
					areaStyle:{}
				  },
				  {
					name: '失败率',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					smooth: true,
					areaStyle:{}
				  },
				  {
					name: '错误率',
					type: 'line', // 类型需与上面引入注册的图表类型一致
					data: [],
					areaStyle:{},
					smooth: true,
				  },
				]
			},
			caseTagOption:{
			  title: {
			     text: '用例各标签数量统计图',
			     left: 'center',
			   },
			  tooltip: {
			    trigger: 'item',
			    formatter: '{b} : {c}',
			  },
			  xAxis: {
			    type: 'category',
			    data: [],
				axisLabel: {
				      rotate: 45, // 旋转45度
				      interval: 0, // 显示所有标签
				      textStyle: {
				        fontSize: 12 // 调整字体大小
				      }
				    }
			  },
			  yAxis: {
			    type: 'value'
			  },
			  series: [
			    {
			      data: [],
			      type: 'bar'
			    }
			  ]
			},
			serverOption:{
			  title: {
			     text: '接口各服务数量统计图',
			     left: 'center',
			   },
			  tooltip: {
			    trigger: 'item',
			    formatter: '{b} : {c}',
			  },
			  xAxis: {
			    type: 'category',
			    data: [],
				axisLabel: {
				      rotate: 45, // 旋转45度
				      interval: 0, // 显示所有标签
				      textStyle: {
				        fontSize: 12 // 调整字体大小
				      }
				    }
			  },
			  yAxis: {
			    type: 'value'
			  },
			  series: [
			    {
			      data: [],
			      type: 'bar'
			    }
			  ]
			},
			testCountOption:{
			  title: {
			     text: '测试用例数量统计图',
			     left: 'center',
			   },
			  tooltip: {
			    trigger: 'item',
			    formatter: '{b} : {c}',
			  },
			  xAxis: {
			    type: 'category',
			    data: []
			  },
			  yAxis: {
			    type: 'value'
			  },
			  series: [
			    {
			      data: [],
			      type: 'bar',
				  itemStyle: {
				        color: function(params) {
				          // 根据索引返回不同颜色
				          var colorList = ['#1890ff', '#ff7f0e', '#5470c6', '#91cc75', '#fac858'];
				          return colorList[params.dataIndex % colorList.length];
				        }
				  }
			    }
			  ]
			},
			apiOption: {
				 title: {
				    text: '接口类型分布图',
				    left: 'center',
				  },
				  tooltip: {
				    trigger: 'item',
				    formatter: '{a} <br/>{b} : {c} ({d}%)',
				  },
				  legend: {
				    orient: 'vertical',
				    left: 'left',
				    data: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS', 'PATCH'],
				  },
				  series: [
				    {
				      name: '接口类型分布图',
				      type: 'pie',
				      radius: '55%',
				      center: ['50%', '60%'],
				      data: [],
				      emphasis: {
				        itemStyle: {
				          shadowBlur: 10,
				          shadowOffsetX: 0,
				          shadowColor: 'rgba(0, 0, 0, 0.5)',
				        },
				      },
				    },
				  ],
			},
			testOption: {
				color: ['#1890ff', '#ff7f0e'], 
				 title: {
				    text: '测试用例类型分布图',
				    left: 'center',
				  },
				  tooltip: {
				    trigger: 'item',
				    formatter: '{a} <br/>{b} : {c} ({d}%)',
				  },
				  legend: {
				    orient: 'vertical',
				    left: 'left',
				    data: ['功能测试用例', '性能测试用例'],
				  },
				  labelLine: {
				    show: false
				  },
				  series: [
				    {
				      name: '测试用例类型分布图',
				      type: 'pie',
				      radius: '55%',
				      center: ['50%', '60%'],
				      data: [],
				      emphasis: {
				        itemStyle: {
				          shadowBlur: 10,
				          shadowOffsetX: 0,
				          shadowColor: 'rgba(0, 0, 0, 0.5)',
				        },
				      },
				    },
				  ],
			},
			testTypeOption: {
				 title: {
				    text: '功能测试类型分布图',
				    left: 'center',
				  },
				  tooltip: {
				    trigger: 'item',
				    formatter: '{a} <br/>{b} : {c} ({d}%)',
				  },
				  legend: {
				    orient: 'vertical',
				    left: 'left',
				    data: ['API', 'WEB UI', 'APP UI'],
				  },
				  series: [
				    {
				      name: '功能测试类型分布图',
				      type: 'pie',
				      radius: '55%',
				      center: ['50%', '60%'],
				      data: '',
				      emphasis: {
				        itemStyle: {
				          shadowBlur: 10,
				          shadowOffsetX: 0,
				          shadowColor: 'rgba(0, 0, 0, 0.5)',
				        },
				      },
				    },
				  ],
			},
			testResultOption: {
				color: ['#52c41a', '#f5222d', '#a8071a', '#bfbfbf'], 
				 title: {
				    text: '最近测试结果分布图',
				    left: 'center',
				  },
				  tooltip: {
				    trigger: 'item',
				    formatter: '{a} <br/>{b} : {c} ({d}%)',
				  },
				  legend: {
				    orient: 'vertical',
				    left: 'left',
				    data: ['成功', '失败', '错误', '未执行'],
				  },
				  series: [
				    {
				      name: '最近测试结果分布图',
				      type: 'pie',
				      radius: '55%',
				      center: ['50%', '60%'],
				      data: [],
				      emphasis: {
				        itemStyle: {
				          shadowBlur: 10,
				          shadowOffsetX: 0,
				          shadowColor: 'rgba(0, 0, 0, 0.5)',
				        },
				      },
				    },
				  ],
			},
		}
	},
	components: {
		'v-chart': VChart
	},
	methods:{
		async getProject(){
			const response = await this.$api.getProject(this.projectInfo.id)
			if (response.status === 200){
				this.projectDetail = {...response.data.result}
				this.testOption.series[0].data = [...this.projectDetail.case_info.test_case_type]
				this.testTypeOption.series[0].data = [...this.projectDetail.case_info.case_type]
				this.testResultOption.series[0].data = [...this.projectDetail.recent_test_result]
				this.apiOption.series[0].data = [...this.projectDetail.api_info.api_type]
				this.serverOption.xAxis.data =  [...this.projectDetail.api_info.services]
				this.serverOption.series[0].data = [...this.projectDetail.api_info.service_count]
				this.testCountOption.xAxis.data =  [...this.projectDetail.case_info.name]
				this.testCountOption.series[0].data = [...this.projectDetail.case_info.count]
				this.caseTagOption.xAxis.data =  [...this.projectDetail.tag_info.tag_names]
				this.caseTagOption.series[0].data = [...this.projectDetail.tag_info.tag_count]
				this.suiteResultOption.xAxis.data =  [...this.projectDetail.suite_info.x_data]
				this.suiteResultOption.series[0].data = [...this.projectDetail.suite_info.s_data]
				this.suiteResultOption.series[1].data = [...this.projectDetail.suite_info.f_data]
				this.suiteResultOption.series[2].data = [...this.projectDetail.suite_info.e_data]
				
				// this.$refs.testTypeChart.setOption(this.testTypeOption)
			}
		},
		
	},
	computed: {
		...mapState(['projectInfo'])
		
	},
	created() {
		this.getProject()
	}
}
</script>

<style scoped>
	.projectIndex{
		background-color: white;
		
	}
	.projectIndex .card{
		width: 120px;
		height: 120px;
		float: left;
		margin: 10px 20px;
	}
	.table {
		height: calc(100vh - 520px);
	}
	.project-info-container {
	  display: flex;
	  flex-direction: column;
	  gap: 10px;
	}
	
	.info-card {
	  border-radius: 8px;
	  border: 1px solid #ebeef5;
	}
	
	.card-header {
	  display: flex;
	  justify-content: space-between;
	  align-items: center;
	  margin-bottom: 20px;
	  padding-bottom: 12px;
	  border-bottom: 1px solid #f0f0f0;
	}
	
	.card-header h2 {
	  margin: 0;
	  
	}
	
	.member-count {
	  font-size: 14px;
	  color: #909399;
	}
	
	.info-grid {
	  display: grid;
	  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
	  gap: 10px;
	}
	
	.info-item {
	  display: flex;
	  flex-direction: column;
	  margin-bottom: 10px;
	}
	
	.info-item.full-width {
	  grid-column: 1 / -1;
	}
	
	.info-label {
	  font-size: 14px;
	  color: #909399;
	  margin-bottom: 8px;
	}
	
	.info-content {
	  font-size: 15px;
	  color: #303133;
	  line-height: 1.5;
	}
	
	.url-content {
	  word-break: break-all;
	  background: #f8f9fa;
	  padding: 8px 12px;
	  border-radius: 4px;
	  border-left: 3px solid #409eff;
	}
	
	.member-list {
	  display: flex;
	  flex-wrap: wrap;
	  gap: 16px;
	}
	
	.member-item {
	  display: flex;
	  align-items: center;
	  gap: 12px;
	  padding: 12px;
	  background: #f8f9fa;
	  border-radius: 8px;
	  width: 186px;
	  transition: all 0.3s;
	}
	
	.member-item:hover {
	  background: #f0f7ff;
	  transform: translateY(-2px);
	}
	
	.member-info {
	  display: flex;
	  flex-direction: column;
	}
	
	.member-name {
	  font-size: 14px;
	  font-weight: 500;
	  color: #303133;
	}
	
	.member-role {
	  font-size: 12px;
	  color: #909399;
	  margin-top: 2px;
	}
		
</style>
